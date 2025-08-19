# Vivid

**Live mathematical and AI visualization library**

Vivid is a TypeScript library for creating interactive mathematical animations and AI model visualizations in the browser. Inspired by Manim but designed for real-time, interactive experiences.

## Features

- Live Animations - Real-time rendering with interactive controls
- Mathematical Objects - Shapes, vectors, graphs, equations
- AI Visualizations - Neural networks, model architectures
- LaTeX Support - Beautiful mathematical notation
- Performance - WebGL acceleration where needed
- Interactive - Timeline scrubbing, parameter controls
- Cross-platform - Works on desktop and mobile

## Architecture

```
vivid/
├── packages/
│   ├── core/           # Core animation engine
│   ├── math/           # Mathematical objects & LaTeX  
│   ├── ml/             # ML/AI visualization components
│   └── react/          # React integration
├── apps/
│   └── playground/     # Interactive demo & testing
└── examples/           # Code examples
```

## Quick Start

```typescript
import { Scene, Circle, Text } from '@vivid/core'

const canvas = document.getElementById('canvas') as HTMLCanvasElement
const scene = new Scene(canvas)

const circle = new Circle({ radius: 1, color: '#3b82f6' })
const text = new Text('Hello Vivid!', { fontSize: 24 })

scene.play(
  Create(circle),
  Write(text.next_to(circle, 'down'))
)
```

## Development

```bash
# Install dependencies
npm install

# Start development playground
npm run playground

# Build all packages
npm run build

# Run tests
npm run test
```

## Packages

- **@vivid/core** - Core animation engine
- **@vivid/math** - Mathematical objects and LaTeX rendering
- **@vivid/ml** - Machine learning visualization components  
- **@vivid/react** - React components and hooks

## License

MIT