import { Locator } from './types';
import { scoreElement } from './scorer';
import { findElement, parseHtml, parseHtmlFile } from './parser';

export { Locator };

export interface ExtractionResult {
  locators: Locator[];
  tagName: string;
}

/**
 * Main entry point for locator extraction.
 */
export async function extractLocators(htmlInput: { html?: string; file?: string }, selector: string): Promise<ExtractionResult> {
  let document: Document;
  
  if (htmlInput.html) {
    document = parseHtml(htmlInput.html);
  } else if (htmlInput.file) {
    document = await parseHtmlFile(htmlInput.file);
  } else {
    throw new Error('Either HTML string or file path must be provided');
  }
  
  const parsed = findElement(document, selector);
  
  if (!parsed) {
    throw new Error(`Element not found for selector: "${selector}"`);
  }
  
  const locators = scoreElement(
    parsed.element,
    parsed.tagName,
    parsed.attributes,
    parsed.textContent
  );
  
  // Sort by tier (ascending - lower is better)
  return {
    locators: locators.sort((a, b) => a.tier - b.tier),
    tagName: parsed.tagName,
  };
}
