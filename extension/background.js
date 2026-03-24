/**
 * Background service worker - handles context menu and scoring logic.
 * Creates context menu item and processes element extraction requests.
 */

// Import scoring library (using importScripts for service worker)
importScripts('lib/utils.js');
importScripts('lib/scorer.js');

// Create context menu when extension is installed
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'get-resilient-locators',
    title: 'Get Resilient Locators',
    contexts: ['all']
  });
  
  chrome.contextMenus.create({
    id: 'add-to-batch',
    title: 'Add to Batch',
    contexts: ['all']
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'get-resilient-locators') {
    // Send message to content script to extract element
    chrome.tabs.sendMessage(tab.id, { type: 'EXTRACT_ELEMENT' }, (response) => {
      if (chrome.runtime.lastError) {
        console.error('Error sending message:', chrome.runtime.lastError);
        storeResults({ error: 'Could not connect to page. Try refreshing.' }, tab.id);
        openPopup();
        return;
      }
      
      if (response && response.success) {
        // Convert attributes object back to Map for scoring
        const attributes = new Map(Object.entries(response.attributes));
        
        const locators = generateLocatorsFromData(
          response.tagName,
          attributes,
          response.textContent
        );
        
        // Store results for popup to display
        storeResults({
          tagName: response.tagName,
          locators: locators,
          outerHTML: response.outerHTML,
          mode: 'single'
        }, tab.id);
        
        // Open popup
        openPopup();
      } else {
        storeResults({ error: response?.error || 'Failed to extract element' }, tab.id);
        openPopup();
      }
    });
  }
  
  if (info.menuItemId === 'add-to-batch') {
    // Add element to batch selection
    chrome.tabs.sendMessage(tab.id, { type: 'ADD_TO_BATCH' }, (response) => {
      if (chrome.runtime.lastError) {
        console.error('Error:', chrome.runtime.lastError);
        return;
      }
      
      if (response && response.success) {
        // Show notification
        chrome.action.setBadgeText({ text: response.count.toString(), tabId: tab.id });
        chrome.action.setBadgeBackgroundColor({ color: '#667eea' });
        
        // Store batch for popup
        chrome.tabs.sendMessage(tab.id, { type: 'GET_BATCH' }, (batchResponse) => {
          if (batchResponse && batchResponse.success) {
            storeResults({
              mode: 'batch',
              elements: batchResponse.elements
            }, tab.id);
          }
        });
      }
    });
  }
});

/**
 * Generate locators from extracted data (without DOM element reference).
 * Uses simplified structural path generation.
 */
function generateLocatorsFromData(tagName, attributes, textContent) {
  const locators = [];
  
  // Tier 1: Explicit testing attributes
  for (const attr of ['data-testid', 'data-cy', 'data-qa']) {
    const value = attributes.get(attr);
    if (value) {
      locators.push({
        tier: 1,
        type: 'css',
        value: `[${attr}=${escapeCssValue(value)}]`,
        description: `Explicit test attribute: ${attr}`
      });
    }
  }
  
  // Tier 2: Accessibility attributes
  for (const attr of ['aria-label', 'title', 'role']) {
    const value = attributes.get(attr);
    if (value) {
      locators.push({
        tier: 2,
        type: 'css',
        value: `[${attr}=${escapeCssValue(value)}]`,
        description: `Accessibility attribute: ${attr}`
      });
    }
  }
  
  // Tier 3: Text content
  if (textContent && textContent.length > 0 && textContent.length < 100) {
    if (!/^\d+$/.test(textContent) && !/^[a-f0-9]{8,}$/i.test(textContent)) {
      locators.push({
        tier: 3,
        type: 'xpath',
        value: `//${tagName}[text()=${escapeXpathValue(textContent)}]`,
        description: `Text content: "${textContent}"`
      });
    }
  }
  
  // Tier 4: Static IDs
  const id = attributes.get('id');
  if (id && !isDynamicId(id)) {
    const escapedId = CSS ? CSS.escape(id) : id.replace(/([^\w-])/g, '\\$1');
    locators.push({
      tier: 4,
      type: 'css',
      value: `#${escapedId}`,
      description: `Static ID: ${id}`
    });
  }
  
  // Tier 5: Class-based selector
  const classList = attributes.get('class');
  if (classList) {
    const classes = classList.split(/\s+/).filter(c => c.length > 0);
    const bestClass = classes
      .filter(c => !/^\d/.test(c) && !/^[a-f0-9]{6,}$/i.test(c))
      .sort((a, b) => b.length - a.length)[0];
    
    if (bestClass) {
      locators.push({
        tier: 5,
        type: 'css',
        value: `${tagName}.${bestClass}`,
        description: 'Class-based selector'
      });
    }
  }
  
  // Tier 5: Name attribute fallback
  const name = attributes.get('name');
  if (name) {
    locators.push({
      tier: 5,
      type: 'css',
      value: `${tagName}[name="${name}"]`,
      description: 'Name attribute selector'
    });
  }
  
  // Tier 5: Type attribute fallback (for inputs)
  const type = attributes.get('type');
  if (type && ['button', 'submit', 'email', 'password', 'text', 'checkbox', 'radio'].includes(type)) {
    locators.push({
      tier: 5,
      type: 'css',
      value: `${tagName}[type="${type}"]`,
      description: 'Type attribute selector'
    });
  }
  
  return locators.sort((a, b) => a.tier - b.tier);
}

/**
 * Store results in session storage for popup to retrieve.
 */
function storeResults(data, tabId) {
  chrome.storage.session.set({
    locatorResults: {
      ...data,
      tabId,
      timestamp: Date.now()
    }
  });
}

/**
 * Open the extension popup.
 */
function openPopup() {
  // Note: programmatic popup opening requires user gesture
  // The popup will open when user clicks the extension icon
  // We'll store results and they'll be displayed when popup opens
  chrome.action.openPopup().catch(() => {
    // If openPopup fails (no user gesture), results are still stored
    // and will show when user clicks the extension icon
    console.log('Popup will open on extension icon click');
  });
}
