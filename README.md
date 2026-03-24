# Resilient Locator Extractor

A CLI tool that parses HTML, identifies a target element, and outputs a ranked list of robust locators for automation frameworks.

## Installation

```bash
npm install
npm run build
```

## Usage

```bash
# From HTML string
npx locator-extract --html "<button data-testid='submit-btn'>Submit</button>" --selector "button"

# From file
npx locator-extract --file ./snippet.html --selector "button.login"
```

## Options

| Option | Description |
|--------|-------------|
| `--html` | Raw HTML string to parse |
| `--file` | Path to HTML file |
| `--selector` | CSS selector to identify target element |
| `--help` | Show usage information |

## Output Format

```
✓ Found target element: <button>

Ranked Locators:
1. [Tier 1] [data-testid="submit-btn"]
   Explicit test attribute: data-testid
2. [Tier 2] [aria-label="Submit form"]
   Accessibility attribute: aria-label
3. [Tier 3] //button[text()='Submit']
   Text content: "Submit"
4. [Tier 4] #login-btn
   Static ID: login-btn
5. [Tier 5] div > form > button:nth-child(2)
   Structural path (least stable)
```

## Locator Tiers

| Tier | Priority | Attribute | Description |
|------|----------|-----------|-------------|
| 1 | Highest | `data-testid`, `data-cy`, `data-qa` | Explicit testing attributes |
| 2 | High | `aria-label`, `title`, `role` | Accessibility attributes |
| 3 | Medium | Text content | Semantic text like "Submit" |
| 4 | Low | `id` | Static IDs (dynamic IDs filtered) |
| 5 | Lowest | Structural path | CSS path from parent |

## Examples

### Button with test ID
```bash
npx locator-extract --html "<button data-testid='login-btn' class='btn primary'>Login</button>" --selector "button"
```

### Form input
```bash
npx locator-extract --html "<input type='email' aria-label='Email address' name='email'>" --selector "input"
```

### Complex nested element
```bash
npx locator-extract --file ./page.html --selector "div.card .submit-button"
```

## Scope

The MVP handles:
- Static HTML parsing
- CSS selector targeting
- Ranked locator output

The MVP does **not** handle:
- Shadow DOM
- Cross-origin iframes
- Client-side JavaScript rendering

## License

MIT
