import { ParsedElement } from './types';
export interface ParseResult {
    document: Document;
    element: ParsedElement;
}
/**
 * Parses HTML string into a virtual DOM using jsdom.
 */
export declare function parseHtml(html: string): Document;
/**
 * Parses HTML from a file path.
 */
export declare function parseHtmlFile(filePath: string): Promise<Document>;
/**
 * Finds and extracts the target element using a CSS selector.
 */
export declare function findElement(document: Document, selector: string): ParsedElement | null;
/**
 * Gets all attributes as a plain object for easier processing.
 */
export declare function getAttributesObject(element: ParsedElement): Record<string, string>;
//# sourceMappingURL=parser.d.ts.map