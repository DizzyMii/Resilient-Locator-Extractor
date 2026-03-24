/**
 * Content script - injected into all pages to extract element data.
 * Listens for messages from background script and returns element info.
 */

// Store the last right-clicked element
let lastClickedElement = null;

// Store batch selection
let batchElements = [];
let batchMode = false;

// Listen for right-click events to capture the target element
document.addEventListener('contextmenu', (event) => {
  lastClickedElement = event.target;
}, true);

// Listen for messages from background script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'EXTRACT_ELEMENT') {
    if (!lastClickedElement) {
      sendResponse({ error: 'No element selected. Please right-click on an element first.' });
      return true;
    }
    
    const element = lastClickedElement;
    const attributes = new Map();
    
    // Extract all attributes
    for (const attr of element.attributes) {
      attributes.set(attr.name, attr.value);
    }
    
    // Extract text content (normalized)
    const textContent = (element.textContent || '')
      .trim()
      .replace(/\s+/g, ' ');
    
    // Get outer HTML (limited to prevent huge responses)
    const outerHTML = element.outerHTML.length > 5000 
      ? element.outerHTML.substring(0, 5000) + '...' 
      : element.outerHTML;
    
    sendResponse({
      tagName: element.tagName.toLowerCase(),
      attributes: Object.fromEntries(attributes),
      textContent,
      outerHTML,
      success: true
    });
    
    return true;
  }
  
  // Validate a locator - check how many elements it finds
  if (message.type === 'VALIDATE_LOCATOR') {
    const { locator, type } = message;
    let count = 0;
    let unique = false;
    
    try {
      if (type === 'css') {
        const elements = document.querySelectorAll(locator);
        count = elements.length;
        unique = count === 1;
      } else if (type === 'xpath') {
        const result = document.evaluate(
          locator,
          document,
          null,
          XPathResult.ORDERED_NODE_SNAPSHOT_TYPE,
          null
        );
        count = result.snapshotLength;
        unique = count === 1;
      }
      
      sendResponse({ count, unique, success: true });
    } catch (error) {
      sendResponse({ count: 0, unique: false, error: error.message, success: true });
    }
    
    return true;
  }
  
  // Batch mode toggle
  if (message.type === 'TOGGLE_BATCH_MODE') {
    batchMode = message.enabled;
    batchElements = [];
    sendResponse({ batchMode, success: true });
    return true;
  }
  
  // Add element to batch
  if (message.type === 'ADD_TO_BATCH') {
    if (!lastClickedElement) {
      sendResponse({ error: 'No element selected' });
      return true;
    }
    
    const element = lastClickedElement;
    const attributes = new Map();
    
    for (const attr of element.attributes) {
      attributes.set(attr.name, attr.value);
    }
    
    const textContent = (element.textContent || '')
      .trim()
      .replace(/\s+/g, ' ');
    
    const elementData = {
      tagName: element.tagName.toLowerCase(),
      attributes: Object.fromEntries(attributes),
      textContent,
      id: `batch-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    };
    
    batchElements.push(elementData);
    sendResponse({ element: elementData, count: batchElements.length, success: true });
    return true;
  }
  
  // Get batch elements
  if (message.type === 'GET_BATCH') {
    sendResponse({ elements: batchElements, success: true });
    return true;
  }
  
  // Clear batch
  if (message.type === 'CLEAR_BATCH') {
    batchElements = [];
    sendResponse({ success: true });
    return true;
  }
  
  if (message.type === 'GET_ELEMENT_AT_POINT') {
    // Alternative: get element at specific coordinates
    const { x, y } = message;
    const element = document.elementFromPoint(x, y);
    
    if (!element) {
      sendResponse({ error: 'No element found at coordinates' });
      return true;
    }
    
    const attributes = new Map();
    for (const attr of element.attributes) {
      attributes.set(attr.name, attr.value);
    }
    
    const textContent = (element.textContent || '')
      .trim()
      .replace(/\s+/g, ' ');
    
    sendResponse({
      tagName: element.tagName.toLowerCase(),
      attributes: Object.fromEntries(attributes),
      textContent,
      success: true
    });
    
    return true;
  }
});
