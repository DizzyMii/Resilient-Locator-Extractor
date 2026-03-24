import { Locator } from './types';
export { Locator };
export interface ExtractionResult {
    locators: Locator[];
    tagName: string;
}
/**
 * Main entry point for locator extraction.
 */
export declare function extractLocators(htmlInput: {
    html?: string;
    file?: string;
}, selector: string): Promise<ExtractionResult>;
//# sourceMappingURL=locator-generator.d.ts.map