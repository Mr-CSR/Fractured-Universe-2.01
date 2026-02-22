# Contributing to Fractured Universe

First off, thank you for considering contributing to Fractured Universe! It's people like you that make this game better for everyone.

## Code of Conduct

This project and everyone participating in it is governed by our Code of Conduct. By participating, you are expected to uphold this code.

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check the issue list as you might find out that you don't need to create one. When you are creating a bug report, please include as many details as possible:

* **Use a clear and descriptive title**
* **Describe the exact steps to reproduce the problem**
* **Provide specific examples**
* **Describe the behavior you observed**
* **Explain which behavior you expected to see**
* **Include screenshots if possible**
* **Include browser version and OS**

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion, please include:

* **Use a clear and descriptive title**
* **Provide a detailed description of the suggested enhancement**
* **Provide specific examples to demonstrate the steps**
* **Describe the current behavior and expected behavior**
* **Explain why this enhancement would be useful**

### Pull Requests

* Fill in the required template
* Do not include issue numbers in the PR title
* Follow the JavaScript/CSS styleguide
* Include screenshots and animated GIFs in your pull request whenever possible
* End all files with a newline
* Avoid platform-dependent code

## Development Setup

```bash
# Clone your fork
git clone https://github.com/your-username/fractured-universe.git

# Navigate to project
cd fractured-universe

# Install backend dependencies
cd backend
npm install

# Run tests
cd ../tests
open test-suite.html
```

## Styleguide

### JavaScript

* Use 4 spaces for indentation
* Use semicolons
* Use single quotes for strings
* Use camelCase for variables and functions
* Use PascalCase for classes
* Comment complex logic

### CSS

* Use 4 spaces for indentation
* Use kebab-case for class names
* Group related properties together
* Use CSS variables for colors

### Commit Messages

* Use the present tense ("Add feature" not "Added feature")
* Use the imperative mood ("Move cursor to..." not "Moves cursor to...")
* Limit the first line to 72 characters
* Reference issues and pull requests liberally after the first line

## Project Structure

```
fractured-universe/
├── frontend/        # Client-side code
├── backend/         # Server-side code
├── docs/           # Documentation
├── tests/          # Test suite
└── assets/         # Game assets
```

## Testing

* Run the test suite before submitting PRs
* Add tests for new features
* Update tests when modifying existing features

## Documentation

* Update README.md with any new features
* Add appropriate documentation to /docs
* Comment complex code
* Update CHANGELOG.md

## Questions?

Feel free to open an issue with your question or reach out to the maintainers.

Thank you for contributing! 🚀
