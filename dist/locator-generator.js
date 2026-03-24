"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractLocators = extractLocators;
const scorer_1 = require("./scorer");
const parser_1 = require("./parser");
/**
 * Main entry point for locator extraction.
 */
async function extractLocators(htmlInput, selector) {
    let document;
    if (htmlInput.html) {
        document = (0, parser_1.parseHtml)(htmlInput.html);
    }
    else if (htmlInput.file) {
        document = await (0, parser_1.parseHtmlFile)(htmlInput.file);
    }
    else {
        throw new Error('Either HTML string or file path must be provided');
    }
    const parsed = (0, parser_1.findElement)(document, selector);
    if (!parsed) {
        throw new Error(`Element not found for selector: "${selector}"`);
    }
    const locators = (0, scorer_1.scoreElement)(parsed.element, parsed.tagName, parsed.attributes, parsed.textContent);
    // Sort by tier (ascending - lower is better)
    return {
        locators: locators.sort((a, b) => a.tier - b.tier),
        tagName: parsed.tagName,
    };
}
//# sourceMappingURL=locator-generator.js.map