"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.scoreElement = scoreElement;
const utils_1 = require("./utils");
// Tier 1: Explicit testing attributes
const TIER1_ATTRS = ['data-testid', 'data-cy', 'data-qa'];
// Tier 2: Accessibility attributes
const TIER2_ATTRS = ['aria-label', 'title', 'role'];
/**
 * Generates all applicable locators for an element, ranked by tier.
 */
function scoreElement(element, tagName, attributes, textContent) {
    const locators = [];
    // Tier 1: Explicit testing attributes
    const tier1Locators = generateTier1Locators(tagName, attributes);
    locators.push(...tier1Locators);
    // Tier 2: Accessibility attributes
    const tier2Locators = generateTier2Locators(tagName, attributes);
    locators.push(...tier2Locators);
    // Tier 3: Semantic text content
    const tier3Locators = generateTier3Locators(tagName, textContent);
    locators.push(...tier3Locators);
    // Tier 4: Static IDs
    const tier4Locators = generateTier4Locators(attributes);
    locators.push(...tier4Locators);
    // Tier 5: Structural path (always generate as fallback)
    const tier5Locators = generateTier5Locators(element, tagName, attributes);
    locators.push(...tier5Locators);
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
                value: `[${attr}=${(0, utils_1.escapeCssValue)(value)}]`,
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
                value: `[${attr}=${(0, utils_1.escapeCssValue)(value)}]`,
                description: `Accessibility attribute: ${attr}`,
            });
        }
    }
    return locators;
}
function generateTier3Locators(tagName, textContent) {
    const locators = [];
    // Only generate text-based locators for meaningful text
    if (textContent && textContent.length > 0 && textContent.length < 100) {
        // Skip if text looks like generated content (random strings, numbers only)
        if (!/^\d+$/.test(textContent) && !/^[a-f0-9]{8,}$/i.test(textContent)) {
            locators.push({
                tier: 3,
                type: 'xpath',
                value: `//${tagName}[text()=${(0, utils_1.escapeXpathValue)(textContent)}]`,
                description: `Text content: "${textContent}"`,
            });
        }
    }
    return locators;
}
function generateTier4Locators(attributes) {
    const locators = [];
    const id = attributes.get('id');
    if (id && !(0, utils_1.isDynamicId)(id)) {
        locators.push({
            tier: 4,
            type: 'css',
            value: `#${CSS.escape(id)}`,
            description: `Static ID: ${id}`,
        });
    }
    return locators;
}
function generateTier5Locators(element, tagName, attributes) {
    const locators = [];
    // Try to build a more stable structural locator using classes if available
    const classList = attributes.get('class');
    const classes = classList ? classList.split(/\s+/).filter(c => c.length > 0) : [];
    // Prefer class-based selector over pure structural
    if (classes.length > 0) {
        // Pick the most descriptive class (longest, no numbers/random strings)
        const bestClass = classes
            .filter(c => !/^\d/.test(c) && !/^[a-f0-9]{6,}$/i.test(c))
            .sort((a, b) => b.length - a.length)[0];
        if (bestClass) {
            const path = (0, utils_1.buildCssPath)(element);
            locators.push({
                tier: 5,
                type: 'css',
                value: `${tagName}.${bestClass}`,
                description: `Class-based selector`,
            });
        }
    }
    // Always add structural fallback
    const structuralPath = (0, utils_1.buildCssPath)(element);
    locators.push({
        tier: 5,
        type: 'css',
        value: structuralPath,
        description: 'Structural path (least stable)',
    });
    return locators;
}
//# sourceMappingURL=scorer.js.map