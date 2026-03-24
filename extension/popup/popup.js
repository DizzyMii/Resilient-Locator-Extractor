/**
 * Popup script - displays locator results and handles copy-to-clipboard.
 * Supports single element, batch mode, validation, and code export.
 */

// Store current results for export
let currentResults = null;

document.addEventListener('DOMContentLoaded', async () => {
  const resultsContainer = document.getElementById('results');
  const elementInfo = document.getElementById('element-info');
  const clearBtn = document.getElementById('clear-btn');
  
  // Load results from session storage
  await loadResults();
  
  // Clear button handler
  clearBtn.addEventListener('click', async () => {
    await chrome.storage.session.remove('locatorResults');
    
    // Clear batch in content script
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab) {
      chrome.tabs.sendMessage(tab.id, { type: 'CLEAR_BATCH' });
      chrome.action.setBadgeText({ text: '' });
    }
    
    showEmptyState();
  });
  
  /**
   * Load and display results from storage.
   */
  async function loadResults() {
    try {
      const { locatorResults } = await chrome.storage.session.get('locatorResults');
      currentResults = locatorResults;
      
      if (!locatorResults) {
        showEmptyState();
        return;
      }
      
      if (locatorResults.error) {
        showError(locatorResults.error);
        return;
      }
      
      // Check mode
      if (locatorResults.mode === 'batch') {
        showBatchResults(locatorResults.elements);
      } else if (locatorResults.locators && locatorResults.locators.length > 0) {
        showLocators(locatorResults.tagName, locatorResults.locators);
      } else {
        showError('No locators generated for this element');
      }
    } catch (error) {
      showError('Failed to load results');
      console.error('Error loading results:', error);
    }
  }
  
  /**
   * Display empty state message.
   */
  function showEmptyState() {
    currentResults = null;
    elementInfo.textContent = '';
    resultsContainer.innerHTML = `
      <div class="empty-state">
        <p>Right-click any element and select <strong>"Get Resilient Locators"</strong></p>
        <p class="hint">Or use <strong>"Add to Batch"</strong> to select multiple elements</p>
      </div>
    `;
  }
  
  /**
   * Display error message.
   */
  function showError(message) {
    elementInfo.textContent = '';
    resultsContainer.innerHTML = `
      <div class="error-state">
        <p>${escapeHtml(message)}</p>
      </div>
    `;
  }
  
  /**
   * Display locators list with validation.
   */
  async function showLocators(tagName, locators) {
    elementInfo.textContent = `<${tagName}>`;
    
    // Validate each locator
    const validatedLocators = await Promise.all(
      locators.map(async (locator) => {
        const validation = await validateLocator(locator.value, locator.type);
        return { ...locator, ...validation };
      })
    );
    
    const html = `
      <div class="locator-list">
        ${validatedLocators.map((locator, index) => `
          <div class="locator-item ${locator.unique ? 'unique' : locator.count > 1 ? 'ambiguous' : ''}" 
               data-value="${escapeHtml(locator.value)}" 
               data-type="${locator.type}"
               data-index="${index}">
            <div class="locator-header">
              <span class="tier-badge tier-${locator.tier}">Tier ${locator.tier}</span>
              <span class="type-badge">${locator.type.toUpperCase()}</span>
              <span class="validation-badge ${locator.unique ? 'valid' : 'invalid'}">
                ${locator.unique ? '✓ Unique' : locator.count > 1 ? `⚠ ${locator.count} matches` : locator.error ? '✗ Invalid' : '0 matches'}
              </span>
            </div>
            <div class="locator-value">${escapeHtml(locator.value)}</div>
            <div class="locator-description">${escapeHtml(locator.description)}</div>
            <div class="copy-hint">Click to copy</div>
            <button class="export-btn" data-locator="${escapeHtml(locator.value)}" data-type="${locator.type}">
              Export Code
            </button>
          </div>
        `).join('')}
      </div>
    `;
    
    resultsContainer.innerHTML = html;
    
    // Add click handlers for copy
    document.querySelectorAll('.locator-item').forEach(item => {
      item.addEventListener('click', async (e) => {
        if (e.target.classList.contains('export-btn')) return;
        const value = item.dataset.value;
        await copyToClipboard(value, item);
      });
    });
    
    // Add export handlers
    document.querySelectorAll('.export-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        showExportModal(btn.dataset.locator, btn.dataset.type);
      });
    });
  }
  
  /**
   * Display batch results.
   */
  async function showBatchResults(elements) {
    elementInfo.textContent = `Batch: ${elements.length} elements`;
    
    const html = `
      <div class="batch-results">
        <div class="batch-header">
          <span>${elements.length} elements selected</span>
          <button id="export-batch-btn" class="btn-primary">Export All</button>
        </div>
        <div class="batch-list">
          ${elements.map((el, idx) => `
            <div class="batch-item" data-index="${idx}">
              <span class="batch-tag">&lt;${el.tagName}&gt;</span>
              <span class="batch-preview">${el.textContent.substring(0, 30)}${el.textContent.length > 30 ? '...' : ''}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    
    resultsContainer.innerHTML = html;
    
    // Export batch handler
    document.getElementById('export-batch-btn').addEventListener('click', () => {
      showBatchExportModal(elements);
    });
  }
  
  /**
   * Validate a locator on the current page.
   */
  async function validateLocator(locator, type) {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab) return { count: 0, unique: false };
      
      return new Promise((resolve) => {
        chrome.tabs.sendMessage(
          tab.id,
          { type: 'VALIDATE_LOCATOR', locator, type },
          (response) => {
            if (chrome.runtime.lastError || !response) {
              resolve({ count: 0, unique: false, error: 'Could not validate' });
            } else {
              resolve(response);
            }
          }
        );
      });
    } catch (error) {
      return { count: 0, unique: false, error: error.message };
    }
  }
  
  /**
   * Show export modal for code generation.
   */
  function showExportModal(locator, type) {
    const modal = document.createElement('div');
    modal.className = 'export-modal';
    modal.innerHTML = `
      <div class="modal-content">
        <div class="modal-header">
          <h3>Export Test Code</h3>
          <button class="close-btn">&times;</button>
        </div>
        <div class="modal-body">
          <div class="framework-tabs">
            <button class="tab active" data-framework="playwright">Playwright</button>
            <button class="tab" data-framework="cypress">Cypress</button>
            <button class="tab" data-framework="selenium">Selenium</button>
          </div>
          <div class="code-output">
            <pre><code>${generateCode(locator, type, 'playwright')}</code></pre>
          </div>
          <button class="copy-code-btn">Copy Code</button>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    
    // Tab switching
    modal.querySelectorAll('.tab').forEach(tab => {
      tab.addEventListener('click', () => {
        modal.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const code = generateCode(locator, type, tab.dataset.framework);
        modal.querySelector('code').textContent = code;
      });
    });
    
    // Copy code
    modal.querySelector('.copy-code-btn').addEventListener('click', async () => {
      const code = modal.querySelector('code').textContent;
      await navigator.clipboard.writeText(code);
      showToast('Code copied!');
    });
    
    // Close modal
    modal.querySelector('.close-btn').addEventListener('click', () => modal.remove());
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.remove();
    });
  }
  
  /**
   * Show batch export modal.
   */
  function showBatchExportModal(elements) {
    const modal = document.createElement('div');
    modal.className = 'export-modal';
    modal.innerHTML = `
      <div class="modal-content modal-large">
        <div class="modal-header">
          <h3>Export Batch Locators</h3>
          <button class="close-btn">&times;</button>
        </div>
        <div class="modal-body">
          <div class="framework-tabs">
            <button class="tab active" data-framework="playwright">Playwright</button>
            <button class="tab" data-framework="cypress">Cypress</button>
            <button class="tab" data-framework="selenium">Selenium</button>
          </div>
          <div class="code-output">
            <pre><code>${generateBatchCode(elements, 'playwright')}</code></pre>
          </div>
          <button class="copy-code-btn">Copy All</button>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    
    // Tab switching
    modal.querySelectorAll('.tab').forEach(tab => {
      tab.addEventListener('click', () => {
        modal.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const code = generateBatchCode(elements, tab.dataset.framework);
        modal.querySelector('code').textContent = code;
      });
    });
    
    // Copy code
    modal.querySelector('.copy-code-btn').addEventListener('click', async () => {
      const code = modal.querySelector('code').textContent;
      await navigator.clipboard.writeText(code);
      showToast('Code copied!');
    });
    
    // Close modal
    modal.querySelector('.close-btn').addEventListener('click', () => modal.remove());
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.remove();
    });
  }
  
  /**
   * Generate test code for a locator.
   */
  function generateCode(locator, type, framework) {
    switch (framework) {
      case 'playwright':
        return type === 'xpath'
          ? `await page.locator('xpath=${locator}').click();`
          : `await page.locator('${locator}').click();`;
      
      case 'cypress':
        return type === 'xpath'
          ? `cy.xpath('${locator}').click();`
          : `cy.get('${locator}').click();`;
      
      case 'selenium':
        return type === 'xpath'
          ? `driver.find_element(By.XPATH, '${locator}').click()`
          : `driver.find_element(By.CSS_SELECTOR, '${locator}').click()`;
      
      default:
        return locator;
    }
  }
  
  /**
   * Generate batch code for multiple elements.
   */
  function generateBatchCode(elements, framework) {
    const lines = [];
    
    lines.push(`// Generated locators for ${elements.length} elements`);
    lines.push(`// Framework: ${framework}\n`);
    
    elements.forEach((el, idx) => {
      lines.push(`// Element ${idx + 1}: <${el.tagName}>`);
      
      // Generate basic locators inline
      if (el.attributes['data-testid']) {
        lines.push(generateCode(`[data-testid="${el.attributes['data-testid']}"]`, 'css', framework));
      } else if (el.attributes['aria-label']) {
        lines.push(generateCode(`[aria-label="${el.attributes['aria-label']}"]`, 'css', framework));
      } else if (el.attributes['id'] && !/\d{6,}/.test(el.attributes['id'])) {
        lines.push(generateCode(`#${el.attributes['id']}`, 'css', framework));
      } else if (el.textContent && el.textContent.length < 50) {
        lines.push(generateCode(`//${el.tagName}[text()='${el.textContent}']`, 'xpath', framework));
      } else {
        lines.push(`// TODO: Add stable locator for <${el.tagName}>`);
      }
      lines.push('');
    });
    
    return lines.join('\n');
  }
  
  /**
   * Copy text to clipboard.
   */
  async function copyToClipboard(text, element) {
    try {
      await navigator.clipboard.writeText(text);
      
      // Visual feedback
      element.classList.add('copied');
      showToast('Copied to clipboard!');
      
      setTimeout(() => {
        element.classList.remove('copied');
      }, 1500);
    } catch (error) {
      console.error('Failed to copy:', error);
      showToast('Failed to copy');
    }
  }
  
  /**
   * Show toast notification.
   */
  function showToast(message) {
    // Remove existing toast
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);
    
    // Trigger animation
    requestAnimationFrame(() => {
      toast.classList.add('show');
    });
    
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 200);
    }, 2000);
  }
  
  /**
   * Escape HTML special characters.
   */
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
});
