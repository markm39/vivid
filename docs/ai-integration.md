# AI Integration Guide

Vivid is designed to work seamlessly with AI code generation. This guide shows how to integrate Vivid with AI systems to create dynamic visualizations from natural language descriptions.

## Why Vivid is AI-Friendly

### Simple, Declarative API

Vivid's API is designed to be intuitive and declarative, making it easy for AI to generate correct code:

```typescript
// Clear, readable syntax that AI can easily generate
const circle = new Circle({ radius: 1 })
const text = new Text('Hello World')
scene.play(new Create(circle))
```

### Predictable Patterns

All Vivid objects and animations follow consistent patterns:

```typescript
// Object creation pattern
const object = new ObjectType(options)

// Animation pattern  
const animation = new AnimationType(target, options)

// Scene management pattern
scene.add(object)
scene.play(animation)
```

### Comprehensive Type System

Full TypeScript support helps AI understand the API structure and generate type-safe code.

## Setting Up AI Integration

### Basic Integration Pattern

```typescript
interface VisualizationRequest {
  description: string
  canvas: HTMLCanvasElement
}

interface VisualizationResponse {
  scene: Scene
  code: string
}

async function generateVisualization(request: VisualizationRequest): Promise<VisualizationResponse> {
  // 1. Send description to AI
  const code = await generateVividCode(request.description)
  
  // 2. Execute the generated code
  const scene = executeVividCode(code, request.canvas)
  
  return { scene, code }
}
```

### AI Prompt Engineering

Structure your AI prompts to generate clean Vivid code:

```typescript
const VIVID_PROMPT = `
You are a Vivid animation library expert. Generate TypeScript code using Vivid to create mathematical visualizations.

Available imports:
- Objects: Scene, Circle, Rectangle, Line, Text, MathText, Axes, Axes3D, FunctionPlot, Surface3D, Vector3D, Matrix, NumberLine, Graph
- Animations: Create, FadeIn, FadeOut, Transform, DrawText, EraseText, Appear, Spin, Flash, AnimationGroup, Sequence
- Utilities: generateId, ORIGIN, UP, DOWN, LEFT, RIGHT, PI, TAU

Rules:
1. Always start with: const scene = new Scene(canvas)
2. Use clear variable names
3. Include comments explaining mathematical concepts
4. Chain method calls for positioning: object.moveTo({x, y}).scale(factor)
5. Use appropriate colors and styling
6. End with scene.play() to start animations

Example request: "Show a sine wave"
Example response:
\`\`\`typescript
const scene = new Scene(canvas)

// Create coordinate axes
const axes = new Axes({
  xRange: [-2*Math.PI, 2*Math.PI],
  yRange: [-2, 2],
  showGrid: true
})

// Create sine wave function
const sineWave = new FunctionPlot({
  func: Math.sin,
  color: { r: 0.2, g: 0.6, b: 1, a: 1 },
  strokeWidth: 3
})

// Add mathematical label
const label = new MathText('f(x) = sin(x)').moveTo({ x: 0, y: 1.5 })

scene.add(axes)
scene.play([
  new Create(sineWave, { duration: 2 }),
  new FadeIn(label, { duration: 1 })
])
\`\`\`

Now generate code for: "{USER_DESCRIPTION}"
`
```

## Example Integrations

### OpenAI GPT Integration

```typescript
import OpenAI from 'openai'

class VividAI {
  private openai: OpenAI
  
  constructor(apiKey: string) {
    this.openai = new OpenAI({ apiKey })
  }
  
  async generateVisualization(description: string, canvas: HTMLCanvasElement) {
    const prompt = this.buildPrompt(description)
    
    const response = await this.openai.chat.completions.create({
      model: "gpt-4",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.1
    })
    
    const code = this.extractCode(response.choices[0].message.content)
    return this.executeCode(code, canvas)
  }
  
  private buildPrompt(description: string): string {
    return VIVID_PROMPT.replace('{USER_DESCRIPTION}', description)
  }
  
  private extractCode(response: string): string {
    const match = response.match(/```typescript\n([\s\S]*?)\n```/)
    return match ? match[1] : response
  }
  
  private executeCode(code: string, canvas: HTMLCanvasElement): Scene {
    // Safe code execution (implement sandbox as needed)
    const func = new Function('canvas', 'vivid', `
      const { Scene, Circle, Text, Create, FadeIn, /* other imports */ } = vivid
      ${code}
      return scene
    `)
    
    return func(canvas, vividExports)
  }
}
```

### Claude Integration

```typescript
class ClaudeVivid {
  async generateVisualization(description: string, canvas: HTMLCanvasElement) {
    const response = await fetch('/api/claude', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: this.buildPrompt(description),
        model: 'claude-3-sonnet'
      })
    })
    
    const { code } = await response.json()
    return this.executeVividCode(code, canvas)
  }
}
```

### Local AI Models

```typescript
// Using a local model like CodeLlama
class LocalVividAI {
  async generateVisualization(description: string, canvas: HTMLCanvasElement) {
    const response = await fetch('/api/local-model', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: this.buildPrompt(description),
        max_tokens: 1000,
        temperature: 0.1
      })
    })
    
    const { generated_text } = await response.json()
    const code = this.extractVividCode(generated_text)
    return this.executeCode(code, canvas)
  }
}
```

## Common AI Generation Patterns

### Mathematical Functions

```typescript
// AI typically generates patterns like this for function visualization:
const scene = new Scene(canvas)
const axes = new Axes({ xRange: [-5, 5], yRange: [-5, 5] })
const func = new FunctionPlot({
  func: x => /* mathematical expression */,
  color: { r: 0.2, g: 0.6, b: 1, a: 1 }
})
scene.add(axes)
scene.play(new Create(func))
```

### 3D Visualizations

```typescript
// AI pattern for 3D scenes:
const scene = new Scene(canvas)
const axes3d = new Axes3D({ xRange: [-3, 3], yRange: [-3, 3], zRange: [-3, 3] })
const surface = new Surface3D({
  func: (x, y) => /* 3D function */,
  xRange: [-Math.PI, Math.PI],
  yRange: [-Math.PI, Math.PI]
})
scene.camera3D.enableControls(true)
scene.add(axes3d)
scene.play(new Create(surface))
```

### Educational Animations

```typescript
// AI pattern for step-by-step explanations:
const scene = new Scene(canvas)

// Step 1: Show the problem
const problem = new MathText('Solve: x^2 + 2x + 1 = 0')
scene.play(new FadeIn(problem))

// Step 2: Show factoring
const factored = new MathText('(x + 1)^2 = 0')
scene.play(new Transform(problem, factored))

// Step 3: Show solution
const solution = new MathText('x = -1')
scene.play(new FadeIn(solution.moveTo({ x: 0, y: -1 })))
```

## Error Handling and Safety

### Code Validation

```typescript
class SafeVividExecutor {
  private allowedImports = [
    'Scene', 'Circle', 'Rectangle', 'Line', 'Text', 'MathText',
    'Axes', 'FunctionPlot', 'Create', 'FadeIn', 'Transform'
    // ... other safe imports
  ]
  
  validateCode(code: string): boolean {
    // Check for dangerous patterns
    const dangerous = [
      'eval', 'Function', 'import', 'require',
      'document', 'window', 'localStorage', 'fetch'
    ]
    
    return !dangerous.some(pattern => code.includes(pattern))
  }
  
  executeCode(code: string, canvas: HTMLCanvasElement): Scene | null {
    if (!this.validateCode(code)) {
      console.error('Code contains unsafe patterns')
      return null
    }
    
    try {
      return this.safeExecute(code, canvas)
    } catch (error) {
      console.error('Code execution failed:', error)
      return null
    }
  }
}
```

### Fallback Patterns

```typescript
class RobustVividAI {
  async generateVisualization(description: string, canvas: HTMLCanvasElement) {
    try {
      return await this.tryGeneration(description, canvas)
    } catch (error) {
      // Fallback to simpler visualization
      return this.createFallbackVisualization(description, canvas)
    }
  }
  
  private createFallbackVisualization(description: string, canvas: HTMLCanvasElement): Scene {
    const scene = new Scene(canvas)
    
    // Simple fallback based on keywords
    if (description.includes('circle')) {
      const circle = new Circle({ radius: 1 })
      scene.play(new Create(circle))
    } else if (description.includes('function')) {
      const axes = new Axes()
      const func = new FunctionPlot({ func: x => x })
      scene.add(axes)
      scene.play(new Create(func))
    } else {
      // Default visualization
      const text = new Text('Visualization not available')
      scene.play(new FadeIn(text))
    }
    
    return scene
  }
}
```

## Real-World Implementation

### React Component Example

```typescript
import React, { useRef, useEffect, useState } from 'react'
import { VividAI } from './vivid-ai'

interface VisualizationProps {
  description: string
  aiProvider: 'openai' | 'claude' | 'local'
}

export function AIVisualization({ description, aiProvider }: VisualizationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [generatedCode, setGeneratedCode] = useState<string>('')
  
  useEffect(() => {
    if (!description || !canvasRef.current) return
    
    generateVisualization()
  }, [description, aiProvider])
  
  const generateVisualization = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const ai = new VividAI(aiProvider)
      const result = await ai.generateVisualization(description, canvasRef.current!)
      setGeneratedCode(result.code)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Generation failed')
    } finally {
      setLoading(false)
    }
  }
  
  return (
    <div>
      <canvas ref={canvasRef} width={800} height={600} />
      {loading && <div>Generating visualization...</div>}
      {error && <div>Error: {error}</div>}
      {generatedCode && (
        <details>
          <summary>Generated Code</summary>
          <pre>{generatedCode}</pre>
        </details>
      )}
    </div>
  )
}
```

### Next.js API Route

```typescript
// pages/api/generate-visualization.ts
import { NextApiRequest, NextApiResponse } from 'next'
import { VividAI } from '../../lib/vivid-ai'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }
  
  const { description, provider = 'openai' } = req.body
  
  try {
    const ai = new VividAI(provider)
    const code = await ai.generateCode(description)
    
    res.status(200).json({ code })
  } catch (error) {
    res.status(500).json({ error: 'Generation failed' })
  }
}
```

## Best Practices

### Prompt Engineering Tips

1. **Be Specific**: Include mathematical details and visual preferences
2. **Use Examples**: Provide sample inputs and expected outputs
3. **Set Constraints**: Specify canvas size, color schemes, animation duration
4. **Include Context**: Mention the educational level or use case

### Code Generation Guidelines

1. **Keep It Simple**: Start with basic patterns and add complexity gradually
2. **Use Comments**: Help AI understand the purpose of each section
3. **Validate Output**: Always check generated code before execution
4. **Handle Errors**: Implement robust error handling and fallbacks

### Performance Optimization

1. **Limit Complexity**: Don't generate overly complex scenes
2. **Cache Results**: Store successful generations for reuse
3. **Stream Updates**: Use streaming APIs for real-time generation
4. **Progressive Enhancement**: Start simple and add details progressively

## Future Possibilities

### Advanced AI Features

- **Interactive Refinement**: Allow users to iteratively improve visualizations
- **Multi-Modal Input**: Support image uploads and voice descriptions  
- **Educational Scaffolding**: Generate step-by-step explanations with visuals
- **Adaptive Complexity**: Adjust visualization complexity based on user level

### Integration Opportunities

- **LMS Integration**: Connect with learning management systems
- **Notebook Environments**: Support Jupyter, Observable, etc.
- **AR/VR Extensions**: Expand to immersive environments
- **Collaborative Editing**: Real-time collaborative visualization creation

The combination of Vivid's intuitive API and AI's natural language understanding opens up exciting possibilities for making mathematical visualization accessible to everyone!