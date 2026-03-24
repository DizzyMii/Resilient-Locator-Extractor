/**
 * Checks if an ID appears to be dynamically generated.
 * Dynamic IDs typically contain long sequences of numbers (6+ consecutive digits).
 */
export declare function isDynamicId(id: string): boolean;
/**
 * Extracts text content from an element, trimmed and normalized.
 */
export declare function extractTextContent(element: Element): string;
/**
 * Escapes special characters for CSS selector.
 */
export declare function escapeCssValue(value: string): string;
/**
 * Escapes special characters for XPath string.
 */
export declare function escapeXpathValue(value: string): string;
/**
 * Gets the nth-child index of an element among its siblings.
 */
export declare function getElementIndex(element: Element): number;
/**
 * Builds a CSS path from element to root (limited depth for readability).
 */
export declare function buildCssPath(element: Element, maxDepth?: number): string;
//# sourceMappingURL=utils.d.ts.map