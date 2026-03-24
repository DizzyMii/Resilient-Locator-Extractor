/**
 * @typedef {1|2|3|4|5} Tier
 * @typedef {'css'|'xpath'} LocatorType
 */

/**
 * @typedef {Object} Locator
 * @property {Tier} tier
 * @property {LocatorType} type
 * @property {string} value
 * @property {string} description
 */

/**
 * @typedef {Object} ElementData
 * @property {string} tagName
 * @property {Map<string, string>} attributes
 * @property {string} textContent
 * @property {Element} element
 */

// Export for use in other scripts (no ES modules in service worker)
if (typeof self !== 'undefined') {
  self.LocatorTypes = {
    TIER1_ATTRS: ['data-testid', 'data-cy', 'data-qa'],
    TIER2_ATTRS: ['aria-label', 'title', 'role'],
  };
}
