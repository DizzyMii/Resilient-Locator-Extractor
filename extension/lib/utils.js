/**
 * Checks if an ID appears to be dynamically generated.
 * Dynamic IDs typically contain long sequences of numbers (6+ consecutive digits).
 * @param {string} id
 * @returns {boolean}
 */
function isDynamicId(id) {
  return /\d{6,}/.test(id);
}

/**
 * Escapes special characters for CSS selector.
 * @param {string} value
 * @returns {string}
 */
function escapeCssValue(value) {
  if (/[^\w-]/.test(value)) {
    return `"${value.replace(/"/g, '\\"')}"`;
  }
  return value;
}

/**
 * Escapes special characters for XPath string.
 * @param {string} value
 * @returns {string}
 */
function escapeXpathValue(value) {
  if (value.includes("'")) {
    const parts = value.split("'");
    return parts.map((part, i) => {
      if (i === parts.length - 1) {
        return `'${part}'`;
      }
      return `'${part}', "'", `;
    }).join('');
  }
  return `'${value}'`;
}

/**
 * Gets the nth-child index of an element among its siblings.
 * @param {Element} element
 * @returns {number}
 */
function getElementIndex(element) {
  const parent = element.parentElement;
  if (!parent) return 1;
  
  const siblings = Array.from(parent.children);
  return siblings.indexOf(element) + 1;
}

/**
 * Builds a CSS path from element to root (limited depth for readability).
 * @param {Element} element
 * @param {number} maxDepth
 * @returns {string}
 */
function buildCssPath(element, maxDepth = 5) {
  const path = [];
  let current = element;
  let depth = 0;
  
  while (current && depth < maxDepth) {
    const tagName = current.tagName.toLowerCase();
    const index = getElementIndex(current);
    
    path.unshift(`${tagName}:nth-child(${index})`);
    
    current = current.parentElement;
    depth++;
  }
  
  return path.join(' > ');
}

// Export for service worker
if (typeof self !== 'undefined') {
  self.isDynamicId = isDynamicId;
  self.escapeCssValue = escapeCssValue;
  self.escapeXpathValue = escapeXpathValue;
  self.getElementIndex = getElementIndex;
  self.buildCssPath = buildCssPath;
}
