# Contributing to liboqs-node

Thank you for your interest in contributing to liboqs-node! This document provides guidelines for contributing to the project.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Making Changes](#making-changes)
- [Testing](#testing)
- [Pull Request Process](#pull-request-process)
- [Coding Standards](#coding-standards)
- [Security](#security)

## Code of Conduct

This project follows a standard code of conduct. By participating, you are expected to uphold this code:

- Use welcoming and inclusive language
- Be respectful of differing viewpoints and experiences
- Gracefully accept constructive criticism
- Focus on what is best for the community
- Show empathy towards other community members

## Getting Started

### Prerequisites

Before you begin, ensure you have:

- Node.js 14+ (recommended: 18+)
- npm or yarn
- C++ compiler (GCC, Clang, or MSVC)
- liboqs library installed
- Git

### Development Setup

1. Fork the repository on GitHub
2. Clone your fork locally:
   ```bash
   git clone https://github.com/YOUR-USERNAME/liboqs-node.git
   cd liboqs-node
   ```
3. Run the development setup script:
   ```bash
   ./scripts/dev-setup.sh
   ```
   Or manual setup:
   ```bash
   npm install
   npm run build
   npm test
   ```

## Making Changes

### Branching Strategy

- `main` - Stable releases
- `develop` - Development branch
- `feature/*` - New features
- `bugfix/*` - Bug fixes
- `hotfix/*` - Critical fixes for production

### Workflow

1. Create a feature branch from `develop`:
   ```bash
   git checkout develop
   git pull origin develop
   git checkout -b feature/your-feature-name
   ```

2. Make your changes
3. Add tests for your changes
4. Ensure all tests pass
5. Commit your changes with a descriptive message
6. Push to your fork and create a pull request

### Commit Messages

Use conventional commit format:

```
type(scope): description

[optional body]

[optional footer]
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `test`: Test additions or modifications
- `build`: Build system changes
- `ci`: CI/CD changes

Examples:
```
feat(kem): add support for ML-KEM algorithms

fix(signature): handle edge case in signature verification

docs(readme): update installation instructions
```

## Testing

### Running Tests

```bash
# Run all tests
npm test

# Run specific test suite
npm run test:unit
npm run test:integration

# Run with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

### Writing Tests

- Write unit tests for all new functionality
- Use descriptive test names that explain what is being tested
- Test both success and error cases
- Mock external dependencies when appropriate
- Aim for >90% code coverage

Test file structure:
```
test/
├── unit/           # Unit tests
├── integration/    # Integration tests
└── setup.ts       # Test setup and utilities
```

### Test Guidelines

- Each source file should have corresponding test files
- Test files should be named `*.test.ts`
- Use Jest testing framework
- Follow AAA pattern: Arrange, Act, Assert
- Use descriptive test names

Example:
```typescript
describe('KEM', () => {
  describe('generateKeypair', () => {
    test('should generate valid key pair with correct lengths', () => {
      // Arrange
      const kem = new KEM('Kyber768');
      
      // Act
      const keyPair = kem.generateKeypairSync();
      
      // Assert
      expect(keyPair.publicKey).toBeInstanceOf(Buffer);
      expect(keyPair.secretKey).toBeInstanceOf(Buffer);
      expect(keyPair.publicKey.length).toBe(1184);
      expect(keyPair.secretKey.length).toBe(2400);
    });
  });
});
```

## Pull Request Process

### Before Submitting

1. Ensure your code follows the coding standards
2. Run the full test suite: `npm test`
3. Run linting: `npm run lint`
4. Run type checking: `npm run typecheck`
5. Update documentation if needed
6. Add entry to CHANGELOG.md if applicable

### PR Requirements

- Clear, descriptive title
- Detailed description of changes
- Reference any related issues
- Include screenshots for UI changes
- Ensure CI passes
- Request review from maintainers

### PR Template

```markdown
## Description
Brief description of the changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Tests added/updated
- [ ] All tests pass
- [ ] Manual testing completed

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] No new warnings
```

## Coding Standards

### TypeScript/JavaScript

- Use TypeScript for all new code
- Follow existing code style (enforced by ESLint/Prettier)
- Use meaningful variable and function names
- Add JSDoc comments for public APIs
- Prefer explicit types over `any`

### C++ (Native Code)

- Follow C++11 standard
- Use RAII for resource management
- Handle all error cases
- Add comments for complex logic
- Use consistent naming conventions

### Documentation

- Update README.md for user-facing changes
- Add JSDoc comments for new APIs
- Update examples if APIs change
- Keep comments up-to-date with code changes

### Code Organization

```
src/
├── lib/          # TypeScript source files
├── native/       # C++ source files
└── types/        # Type definitions

test/
├── unit/         # Unit tests
└── integration/  # Integration tests

examples/         # Usage examples
docs/            # Additional documentation
scripts/         # Build and utility scripts
```

## Security

### Reporting Security Issues

Do not report security vulnerabilities through public GitHub issues. Instead:

1. Include detailed description
2. Provide steps to reproduce
3. Allow time for response before disclosure

### Security Guidelines

- Never commit secrets or credentials
- Validate all inputs
- Use secure coding practices
- Follow cryptographic best practices
- Handle sensitive data carefully
- Clear sensitive data from memory when possible

### Cryptographic Code

- Follow established cryptographic standards
- Don't implement custom crypto algorithms
- Use constant-time operations when appropriate
- Validate key lengths and parameters
- Handle cryptographic errors properly

## Getting Help

- Check existing issues and discussions
- Read the documentation and examples
- Ask questions in GitHub discussions
- Join our Discord/Slack (if applicable)

## Recognition

Contributors will be recognized in:
- CONTRIBUTORS.md file
- Release notes
- Project documentation

Thank you for contributing to liboqs-node! 🚀
