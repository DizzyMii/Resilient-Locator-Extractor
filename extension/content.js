/**
 * Content script - injected into all pages to extract element data.
 * Listens for messages from background script and returns element info.
 */

// Store the last right-clicked element
let lastClickedElement = null;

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
    
    return true; // Keep message channel open for async response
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
