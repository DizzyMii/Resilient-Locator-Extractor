/**
 * Popup script - displays locator results and handles copy-to-clipboard.
 */

document.addEventListener('DOMContentLoaded', async () => {
  const resultsContainer = document.getElementById('results');
  const elementInfo = document.getElementById('element-info');
  const clearBtn = document.getElementById('clear-btn');
  
  // Load results from session storage
  await loadResults();
  
  // Clear button handler
  clearBtn.addEventListener('click', async () => {
    await chrome.storage.session.remove('locatorResults');
    showEmptyState();
  });
  
  /**
   * Load and display results from storage.
   */
  async function loadResults() {
    try {
      const { locatorResults } = await chrome.storage.session.get('locatorResults');
      
      if (!locatorResults) {
        showEmptyState();
        return;
      }
      
      if (locatorResults.error) {
        showError(locatorResults.error);
        return;
      }
      
      if (locatorResults.locators && locatorResults.locators.length > 0) {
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
    elementInfo.textContent = '';
    resultsContainer.innerHTML = `
      <div class="empty-state">
        <p>Right-click any element on a page and select <strong>"Get Resilient Locators"</strong></p>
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
   * Display locators list.
   */
  function showLocators(tagName, locators) {
    elementInfo.textContent = `<${tagName}>`;
    
    const html = `
      <div class="locator-list">
        ${locators.map((locator, index) => `
          <div class="locator-item" data-value="${escapeHtml(locator.value)}" data-index="${index}">
            <div class="locator-header">
              <span class="tier-badge tier-${locator.tier}">Tier ${locator.tier}</span>
              <span class="type-badge">${locator.type.toUpperCase()}</span>
            </div>
            <div class="locator-value">${escapeHtml(locator.value)}</div>
            <div class="locator-description">${escapeHtml(locator.description)}</div>
            <div class="copy-hint">Click to copy</div>
          </div>
        `).join('')}
      </div>
    `;
    
    resultsContainer.innerHTML = html;
    
    // Add click handlers for copy
    document.querySelectorAll('.locator-item').forEach(item => {
      item.addEventListener('click', async () => {
        const value = item.dataset.value;
        await copyToClipboard(value, item);
      });
    });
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
