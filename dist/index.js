#!/usr/bin/env node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const locator_generator_1 = require("./locator-generator");
const USAGE = `
Resilient Locator Extractor - Generate ranked locators for automation

Usage:
  locator-extract --html "<html>" --selector "css.selector"
  locator-extract --file path/to/file.html --selector "css.selector"

Options:
  --html      Raw HTML string to parse
  --file      Path to HTML file
  --selector  CSS selector to identify target element

Examples:
  locator-extract --html "<button data-testid='btn'>Click</button>" --selector "button"
  locator-extract --file ./snippet.html --selector "button.login"
`;
function parseArgs(args) {
    const result = {
        selector: '',
    };
    for (let i = 0; i < args.length; i++) {
        const arg = args[i];
        if (arg === '--html') {
            result.html = args[++i];
        }
        else if (arg === '--file') {
            result.file = args[++i];
        }
        else if (arg === '--selector') {
            result.selector = args[++i];
        }
        else if (arg === '--help' || arg === '-h') {
            console.log(USAGE);
            process.exit(0);
        }
    }
    return result;
}
function formatOutput(locators, tagName) {
    const lines = [];
    lines.push(`✓ Found target element: <${tagName}>`);
    lines.push('');
    lines.push('Ranked Locators:');
    locators.forEach((locator, index) => {
        const tierLabel = `[Tier ${locator.tier}]`;
        const typeLabel = `(${locator.type.toUpperCase()})`;
        lines.push(`${index + 1}. ${tierLabel} ${locator.value}`);
        lines.push(`   ${locator.description}`);
    });
    return lines.join('\n');
}
async function main() {
    const args = parseArgs(process.argv.slice(2));
    // Validate inputs
    if (!args.selector) {
        console.error('Error: --selector is required');
        console.log(USAGE);
        process.exit(1);
    }
    if (!args.html && !args.file) {
        console.error('Error: Either --html or --file is required');
        console.log(USAGE);
        process.exit(1);
    }
    try {
        const result = await (0, locator_generator_1.extractLocators)({ html: args.html, file: args.file }, args.selector);
        if (result.locators.length === 0) {
            console.error('Error: Could not generate any locators for the element');
            process.exit(1);
        }
        const output = formatOutput(result.locators, result.tagName);
        console.log(output);
    }
    catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.error(`Error: ${message}`);
        process.exit(1);
    }
}
main();
//# sourceMappingURL=index.js.map