export type Tier = 1 | 2 | 3 | 4 | 5;
export type LocatorType = 'css' | 'xpath';
export interface Locator {
    tier: Tier;
    type: LocatorType;
    value: string;
    description: string;
}
export interface ScoredElement {
    tagName: string;
    attributes: Record<string, string>;
    textContent: string;
    parentPath: string;
}
export interface ParsedElement {
    element: Element;
    tagName: string;
    attributes: Map<string, string>;
    textContent: string;
}
export interface CliArgs {
    html?: string;
    file?: string;
    selector: string;
}
//# sourceMappingURL=types.d.ts.map