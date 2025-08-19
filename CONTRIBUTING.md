# Contributing to Vivid

Thank you for your interest in contributing to Vivid! This guide will help you get started with contributing to the project.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Project Structure](#project-structure)
- [Making Changes](#making-changes)
- [Testing](#testing)
- [Submitting Changes](#submitting-changes)
- [Documentation](#documentation)
- [Community](#community)

## Code of Conduct

This project follows a simple code of conduct: be respectful, inclusive, and constructive in all interactions. We welcome contributors of all skill levels and backgrounds.

## Getting Started

### Prerequisites

- Node.js 16+ and npm
- Git
- A modern web browser for testing

### Types of Contributions

We welcome several types of contributions:

- **Bug Reports** - Help us identify and fix issues
- **Feature Requests** - Suggest new capabilities
- **Code Contributions** - Submit bug fixes and new features
- **Documentation** - Improve guides, examples, and API docs
- **Examples** - Add new visualization examples
- **Testing** - Help expand test coverage

## Development Setup

1. **Fork and Clone**
   ```bash
   git clone https://github.com/yourusername/vivid.git
   cd vivid
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Start Development Environment**
   ```bash
   npm run dev
   ```
   This starts the playground at http://localhost:3000

4. **Verify Setup**
   - Open the playground in your browser
   - Check that examples are running
   - Try modifying an example to ensure hot reloading works

## Project Structure

```
vivid/
├── packages/core/           # Main library
│   ├── src/
│   │   ├── objects/        # VividObject implementations
│   │   ├── animations/     # Animation classes
│   │   ├── Scene.ts        # Scene management
│   │   ├── Timeline.ts     # Animation timeline
│   │   ├── Updater.ts      # Updater system
│   │   ├── types.ts        # TypeScript type definitions
│   │   ├── utils.ts        # Utility functions
│   │   └── index.ts        # Public API exports
│   ├── dist/               # Built output
│   └── package.json
├── apps/playground/         # Development playground
│   ├── src/
│   │   ├── main.ts         # Playground examples
│   │   └── index.html
│   └── package.json
├── docs/                   # Documentation (to be created)
├── examples/               # Example implementations
└── README.md
```

### Key Concepts

- **VividObject** - Base interface for all renderable objects
- **Animation** - Interface for all animations
- **Scene** - Manages objects and rendering
- **Timeline** - Handles animation sequencing
- **Updater** - System for continuous object updates

## Making Changes

### Adding New Objects

1. Create a new file in `packages/core/src/objects/`
2. Implement the `VividObject` interface:
   ```typescript
   import type { VividObject, Point2D, Color, Transform2D } from '../types.js'

   export class MyObject implements VividObject {
     id: string
     transform: Transform2D
     color: Color
     visible: boolean = true

     constructor(options: MyObjectOptions) {
       // Implementation
     }

     update(deltaTime: number): void {
       // Update logic
     }

     render(ctx: CanvasRenderingContext2D): void {
       // Rendering logic
     }

     getBounds(): { min: Point2D; max: Point2D } {
       // Bounding box calculation
     }
   }
   ```
3. Export from `src/index.ts`
4. Add example usage to the playground

### Adding New Animations

1. Create a new file in `packages/core/src/animations/`
2. Implement the `Animation` interface:
   ```typescript
   import type { Animation, VividObject } from '../types.js'

   export class MyAnimation implements Animation {
     id: string
     duration: number
     completed: boolean = false

     constructor(target: VividObject, options?: MyAnimationOptions) {
       // Implementation
     }

     start?(): void {
       // Optional initialization
     }

     update(deltaTime: number): void {
       // Animation logic
     }

     render?(ctx: CanvasRenderingContext2D): void {
       // Optional custom rendering
     }

     reset?(): void {
       // Optional reset logic
     }
   }
   ```
3. Export from `src/index.ts`
4. Add example to playground

### Code Style Guidelines

- Use TypeScript strict mode
- Follow existing naming conventions
- Add JSDoc comments for public APIs
- Use explicit return types for functions
- Prefer composition over inheritance
- Keep files focused and single-purpose

### Performance Considerations

- Minimize allocations in render loops
- Use object pooling for frequently created objects
- Cache expensive calculations
- Profile changes with the playground

## Testing

### Running Tests

```bash
npm test
```

### Writing Tests

- Add unit tests for new functions
- Test edge cases and error conditions
- Use the playground for integration testing
- Test animations at different speeds

### Manual Testing

1. Run examples in the playground
2. Test on different browsers
3. Verify TypeScript compilation
4. Check performance with complex scenes

## Submitting Changes

### Before Submitting

1. **Run Tests**
   ```bash
   npm test
   npm run build
   ```

2. **Update Documentation**
   - Add/update JSDoc comments
   - Update README if needed
   - Add examples to playground

3. **Test in Playground**
   - Verify your changes work
   - Add example demonstrating new features

### Pull Request Process

1. **Create Feature Branch**
   ```bash
   git checkout -b feature/my-new-feature
   ```

2. **Make Commits**
   - Use clear, descriptive commit messages
   - Make atomic commits (one logical change per commit)

3. **Push and Create PR**
   ```bash
   git push origin feature/my-new-feature
   ```

4. **PR Description**
   - Describe what the change does
   - Include screenshots/videos for visual changes
   - Reference any related issues
   - List testing performed

### Commit Message Format

Use clear, descriptive commit messages:

```
Add Circle animation support

- Implement CircleGrow animation
- Add example to playground
- Update API documentation
```

## Documentation

### API Documentation

- Use JSDoc comments for all public methods
- Include usage examples in comments
- Document parameter types and return values

### Examples

- Add examples to `apps/playground/src/main.ts`
- Include both simple and complex use cases
- Add comments explaining key concepts

### README Updates

Update the main README.md when adding:
- New major features
- New object types
- New animation types
- Breaking changes

## Community

### Getting Help

- **GitHub Issues** - For bugs and feature requests
- **GitHub Discussions** - For questions and general discussion
- **Code Review** - All PRs receive review and feedback

### Reporting Issues

When reporting bugs, please include:
- Vivid version
- Browser and version
- Minimal reproduction case
- Expected vs actual behavior
- Console errors (if any)

### Feature Requests

For new features, please describe:
- Use case and motivation
- Proposed API (if applicable)
- Examples of similar features in other libraries
- Willingness to implement

## Recognition

Contributors will be recognized in:
- CONTRIBUTORS.md file
- Release notes for significant contributions
- Special thanks in documentation

Thank you for contributing to Vivid! Your help makes mathematical visualization more accessible to everyone.