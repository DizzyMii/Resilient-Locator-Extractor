/**
 * Checks if an ID appears to be dynamically generated.
 * Dynamic IDs typically contain long sequences of numbers (6+ consecutive digits).
 */
export function isDynamicId(id: string): boolean {
  // Match 6 or more consecutive digits
  return /\d{6,}/.test(id);
}

/**
 * Extracts text content from an element, trimmed and normalized.
 */
export function extractTextContent(element: Element): string {
  const text = element.textContent?.trim() || '';
  // Normalize whitespace
  return text.replace(/\s+/g, ' ');
}

/**
 * Escapes special characters for CSS selector.
 */
export function escapeCssValue(value: string): string {
  // If value contains special chars, wrap in quotes and escape quotes inside
  if (/[^\w-]/.test(value)) {
    return `"${value.replace(/"/g, '\\"')}"`;
  }
  return value;
}

/**
 * Escapes special characters for XPath string.
 */
export function escapeXpathValue(value: string): string {
  // If contains single quotes, use concat pattern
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
 */
export function getElementIndex(element: Element): number {
  const parent = element.parentElement;
  if (!parent) return 1;
  
  const siblings = Array.from(parent.children);
  return siblings.indexOf(element) + 1;
}

/**
 * Builds a CSS path from element to root (limited depth for readability).
 */
export function buildCssPath(element: Element, maxDepth: number = 5): string {
  const path: string[] = [];
  let current: Element | null = element;
  let depth = 0;
  
  while (current && depth < maxDepth) {
    const tagName = current.tagName.toLowerCase();
    const index = getElementIndex(current);
    
    // Use nth-child for specificity
    path.unshift(`${tagName}:nth-child(${index})`);
    
    current = current.parentElement;
    depth++;
  }
  
  return path.join(' > ');
}
