# Contributing to Resilient Locator Extractor

Thank you for your interest in contributing! This document provides guidelines and instructions.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [How to Contribute](#how-to-contribute)
- [Development Setup](#development-setup)
- [Pull Request Process](#pull-request-process)
- [Coding Standards](#coding-standards)

## Code of Conduct

This project follows the [Contributor Covenant Code of Conduct](CODE_OF_CONDUCT.md). By participating, you agree to uphold this code.

## How to Contribute

### Reporting Bugs

1. Check [existing issues](../../issues) to avoid duplicates
2. Use the bug report template
3. Include: browser version, steps to reproduce, expected vs actual behavior

### Suggesting Features

1. Open a discussion or issue with the "enhancement" label
2. Describe the use case and expected benefit

### Submitting Changes

1. Fork the repository
2. Create a feature branch (`feat/<scope>/<description>`)
3. Make your changes
4. Submit a pull request

## Development Setup

### Prerequisites

- Node.js 18+
- npm 9+

### Installation

```bash
git clone https://github.com/DizzyMii/Resilient-Locator-Extractor.git
cd Resilient-Locator-Extractor
npm install
npm run build
```

### Running the CLI

```bash
node dist/index.js --html "<button data-testid='test'>Click</button>" --selector "button"
```

### Running the Extension

1. Generate icons: `node extension/generate-icons.js`
2. Load `extension/` folder in Chrome as unpacked extension

## Pull Request Process

1. **Branch naming:**
   - `feat/<scope>/<description>` - new features
   - `fix/<scope>/<description>` - bug fixes
   - `docs/<description>` - documentation
   - `chore/<description>` - maintenance

2. **Commit messages:** Follow [Conventional Commits](https://www.conventionalcommits.org/)
   ```
   feat(extension): add locator validation
   fix(scorer): handle dynamic ID edge case
   docs(readme): update installation instructions
   ```

3. **Atomic commits:** Each commit should be one logical change

4. **Tests:** Add tests for new functionality (when test suite exists)

5. **Documentation:** Update README for user-facing changes

6. **PR size:** Keep PRs under 400 lines when possible

## Coding Standards

- **TypeScript:** Strict mode enabled
- **Formatting:** Consistent with existing code
- **Comments:** Document "why", not "what"
- **Naming:** Descriptive variable and function names

## Questions?

Open a [discussion](../../discussions) or reach out to the maintainers.
