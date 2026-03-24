/**
 * Scoring engine for generating ranked locators.
 * Ported from src/scorer.ts for browser extension use.
 */

// Tier 1: Explicit testing attributes
const TIER1_ATTRS = ['data-testid', 'data-cy', 'data-qa'];

// Tier 2: Accessibility attributes
const TIER2_ATTRS = ['aria-label', 'title', 'role'];

/**
 * Generates all applicable locators for an element, ranked by tier.
 * @param {Element} element - The DOM element
 * @param {string} tagName - Element tag name
 * @param {Map<string, string>} attributes - Element attributes
 * @param {string} textContent - Element text content
 * @returns {Array<{tier: number, type: string, value: string, description: string}>}
 */
function scoreElement(element, tagName, attributes, textContent) {
  const locators = [];
  
  // Tier 1: Explicit testing attributes
  locators.push(...generateTier1Locators(tagName, attributes));
  
  // Tier 2: Accessibility attributes
  locators.push(...generateTier2Locators(tagName, attributes));
  
  // Tier 3: Semantic text content
  locators.push(...generateTier3Locators(tagName, textContent));
  
  // Tier 4: Static IDs
  locators.push(...generateTier4Locators(attributes));
  
  // Tier 5: Structural path
  locators.push(...generateTier5Locators(element, tagName, attributes));
  
  return locators;
}

function generateTier1Locators(tagName, attributes) {
  const locators = [];
  
  for (const attr of TIER1_ATTRS) {
    const value = attributes.get(attr);
    if (value) {
      locators.push({
        tier: 1,
        type: 'css',
        value: `[${attr}=${escapeCssValue(value)}]`,
        description: `Explicit test attribute: ${attr}`,
      });
    }
  }
  
  return locators;
}

function generateTier2Locators(tagName, attributes) {
  const locators = [];
  
  for (const attr of TIER2_ATTRS) {
    const value = attributes.get(attr);
    if (value) {
      locators.push({
        tier: 2,
        type: 'css',
        value: `[${attr}=${escapeCssValue(value)}]`,
        description: `Accessibility attribute: ${attr}`,
      });
    }
  }
  
  return locators;
}

function generateTier3Locators(tagName, textContent) {
  const locators = [];
  
  if (textContent && textContent.length > 0 && textContent.length < 100) {
    if (!/^\d+$/.test(textContent) && !/^[a-f0-9]{8,}$/i.test(textContent)) {
      locators.push({
        tier: 3,
        type: 'xpath',
        value: `//${tagName}[text()=${escapeXpathValue(textContent)}]`,
        description: `Text content: "${textContent}"`,
      });
    }
  }
  
  return locators;
}

function generateTier4Locators(attributes) {
  const locators = [];
  
  const id = attributes.get('id');
  if (id && !isDynamicId(id)) {
    // Use CSS.escape if available, otherwise manual escape
    const escapedId = CSS ? CSS.escape(id) : id.replace(/([^\w-])/g, '\\$1');
    locators.push({
      tier: 4,
      type: 'css',
      value: `#${escapedId}`,
      description: `Static ID: ${id}`,
    });
  }
  
  return locators;
}

function generateTier5Locators(element, tagName, attributes) {
  const locators = [];
  
  const classList = attributes.get('class');
  const classes = classList ? classList.split(/\s+/).filter(c => c.length > 0) : [];
  
  if (classes.length > 0) {
    const bestClass = classes
      .filter(c => !/^\d/.test(c) && !/^[a-f0-9]{6,}$/i.test(c))
      .sort((a, b) => b.length - a.length)[0];
    
    if (bestClass) {
      locators.push({
        tier: 5,
        type: 'css',
        value: `${tagName}.${bestClass}`,
        description: 'Class-based selector',
      });
    }
  }
  
  const structuralPath = buildCssPath(element);
  locators.push({
    tier: 5,
    type: 'css',
    value: structuralPath,
    description: 'Structural path (least stable)',
  });
  
  return locators;
}

// Export for service worker
if (typeof self !== 'undefined') {
  self.scoreElement = scoreElement;
  self.TIER1_ATTRS = TIER1_ATTRS;
  self.TIER2_ATTRS = TIER2_ATTRS;
}
