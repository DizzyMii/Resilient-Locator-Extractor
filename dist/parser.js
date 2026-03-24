"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseHtml = parseHtml;
exports.parseHtmlFile = parseHtmlFile;
exports.findElement = findElement;
exports.getAttributesObject = getAttributesObject;
const jsdom_1 = require("jsdom");
/**
 * Parses HTML string into a virtual DOM using jsdom.
 */
function parseHtml(html) {
    const dom = new jsdom_1.JSDOM(html);
    return dom.window.document;
}
/**
 * Parses HTML from a file path.
 */
async function parseHtmlFile(filePath) {
    const fs = await Promise.resolve().then(() => __importStar(require('fs/promises')));
    const html = await fs.readFile(filePath, 'utf-8');
    return parseHtml(html);
}
/**
 * Finds and extracts the target element using a CSS selector.
 */
function findElement(document, selector) {
    const element = document.querySelector(selector);
    if (!element) {
        return null;
    }
    const attributes = new Map();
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
function getAttributesObject(element) {
    const obj = {};
    element.attributes.forEach((value, key) => {
        obj[key] = value;
    });
    return obj;
}
//# sourceMappingURL=parser.js.map