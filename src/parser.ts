import { JSDOM } from 'jsdom';
import { ParsedElement } from './types';

export interface ParseResult {
  document: Document;
  element: ParsedElement;
}

/**
 * Parses HTML string into a virtual DOM using jsdom.
 */
export function parseHtml(html: string): Document {
  const dom = new JSDOM(html);
  return dom.window.document;
}

/**
 * Parses HTML from a file path.
 */
export async function parseHtmlFile(filePath: string): Promise<Document> {
  const fs = await import('fs/promises');
  const html = await fs.readFile(filePath, 'utf-8');
  return parseHtml(html);
}

/**
 * Finds and extracts the target element using a CSS selector.
 */
export function findElement(document: Document, selector: string): ParsedElement | null {
  const element = document.querySelector(selector);
  
  if (!element) {
    return null;
  }
  
  const attributes = new Map<string, string>();
  for (const attr of Array.from(element.attributes)) {
    attributes.set(attr.name, attr.value);
  }
  
  return {
    element,
    tagName: element.tagName.toLowerCase(),
    attributes,
    textContent: element.textContent?.trim().replace(/\s+/g, ' ') || '',
  };
}

/**
 * Gets all attributes as a plain object for easier processing.
 */
export function getAttributesObject(element: ParsedElement): Record<string, string> {
  const obj: Record<string, string> = {};
  element.attributes.forEach((value, key) => {
    obj[key] = value;
  });
  return obj;
}
