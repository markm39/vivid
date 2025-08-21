# Vivid API Reference

Complete reference for all classes, methods, and properties in the Vivid animation library.

## Core Classes

### Scene

Main container that manages objects, animations, and rendering.

```typescript
class Scene {
  constructor(canvas: HTMLCanvasElement, options?: SceneOptions)
}
```

#### Properties
- `canvas: HTMLCanvasElement` - The HTML canvas element for rendering
- `ctx: CanvasRenderingContext2D` - 2D rendering context
- `objects: VividObject[]` - Array of objects in the scene
- `animations: Animation[]` - Array of currently running animations
- `camera3D: Camera3D` - 3D camera for perspective projection
- `isPlaying: boolean` - Whether animations are currently running

#### Methods

**`add(object: VividObject): void`**
Adds an object to the scene.

```typescript
const circle = new Circle({ radius: 1 })
scene.add(circle)
```

**`remove(object: VividObject): void`**
Removes an object from the scene.

**`play(animations: Animation | Animation[]): void`**
Starts playing one or more animations.

```typescript
scene.play(new Create(circle))
scene.play([new Create(circle), new FadeIn(text)])
```

**`stop(): void`**
Stops all animations and the render loop.

**`clear(): void`**
Removes all objects from the scene.

**`addUpdater(updater: Updater): void`**
Adds an updater for continuous object updates.

### Timeline

Manages animation sequencing and timing.

```typescript
class Timeline {
  constructor()
}
```

#### Properties
- `animations: Animation[]` - Queue of animations
- `currentTime: number` - Current playback time in seconds
- `isPlaying: boolean` - Whether timeline is playing

#### Methods

**`add(animation: Animation, startTime?: number): void`**
Adds animation to timeline at specified time.

**`play(): void`**
Starts timeline playback.

**`pause(): void`**
Pauses timeline playback.

**`seek(time: number): void`**
Seeks to specific time in timeline.

## Mathematical Objects

### Circle

Renders a circle with customizable appearance.

```typescript
class Circle implements VividObject {
  constructor(options: CircleOptions)
}
```

#### Options
```typescript
interface CircleOptions {
  radius?: number          // Default: 1
  color?: Color           // Default: white
  strokeColor?: Color     // Default: white  
  strokeWidth?: number    // Default: 2
  filled?: boolean        // Default: false
}
```

#### Properties
- `id: string` - Unique identifier
- `radius: number` - Circle radius
- `color: Color` - Fill color
- `strokeColor: Color` - Stroke color
- `strokeWidth: number` - Stroke width
- `filled: boolean` - Whether circle is filled
- `transform: Transform2D` - Position, scale, rotation
- `visible: boolean` - Visibility state

#### Methods

**`moveTo(position: Point2D): Circle`**
Moves circle to absolute position.

```typescript
circle.moveTo({ x: 2, y: 1 })
```

**`shift(offset: Point2D): Circle`**
Moves circle by relative offset.

**`scale(factor: number): Circle`**
Scales circle by factor.

**`rotate(angle: number): Circle`**
Rotates circle by angle (radians).

**`setColor(color: Color): Circle`**
Sets fill color.

**`setStrokeColor(color: Color): Circle`**
Sets stroke color.

### Rectangle

Renders a rectangle with customizable appearance.

```typescript
class Rectangle implements VividObject {
  constructor(options: RectangleOptions)
}
```

#### Options
```typescript
interface RectangleOptions {
  width?: number          // Default: 2
  height?: number         // Default: 1
  color?: Color          // Default: white
  strokeColor?: Color    // Default: white
  strokeWidth?: number   // Default: 2
  filled?: boolean       // Default: false
  cornerRadius?: number  // Default: 0 (sharp corners)
}
```

#### Properties
- `width: number` - Rectangle width
- `height: number` - Rectangle height
- `cornerRadius: number` - Corner radius for rounded rectangles
- Plus all VividObject properties

### Line

Renders a line between two points.

```typescript
class Line implements VividObject {
  constructor(options: LineOptions)
}
```

#### Options
```typescript
interface LineOptions {
  start?: Point2D        // Default: origin
  end?: Point2D          // Default: { x: 1, y: 0 }
  color?: Color          // Default: white
  strokeWidth?: number   // Default: 2
  strokeStyle?: 'solid' | 'dashed' | 'dotted'  // Default: 'solid'
}
```

#### Properties
- `start: Point2D` - Start point
- `end: Point2D` - End point
- `strokeStyle: string` - Line style

#### Methods

**`setPoints(start: Point2D, end: Point2D): Line`**
Sets both start and end points.

### Text

Renders text with various styling options.

```typescript
class Text implements VividObject {
  constructor(text: string, options?: TextOptions)
}
```

#### Options
```typescript
interface TextOptions {
  fontSize?: number       // Default: 24
  fontFamily?: string     // Default: 'Arial'
  color?: Color          // Default: white
  align?: 'left' | 'center' | 'right'  // Default: 'center'
  baseline?: 'top' | 'middle' | 'bottom'  // Default: 'middle'
  maxWidth?: number      // Text wrapping width
}
```

#### Properties
- `text: string` - Text content
- `fontSize: number` - Font size in pixels
- `fontFamily: string` - Font family
- `align: string` - Text alignment
- `baseline: string` - Text baseline

#### Methods

**`setText(newText: string): Text`**
Changes text content.

**`getText(): string`**
Gets current text content.

**`setFontSize(size: number): Text`**
Sets font size.

### MathText

Renders mathematical notation and LaTeX-style expressions.

```typescript
class MathText implements VividObject {
  constructor(expression: string, options?: MathTextOptions)
}
```

#### Options
```typescript
interface MathTextOptions extends TextOptions {
  renderMode?: 'unicode' | 'canvas' | 'latex'  // Default: 'unicode'
  superscriptScale?: number     // Default: 0.7
  subscriptScale?: number       // Default: 0.7
}
```

#### Properties
- `expression: string` - Mathematical expression
- `renderMode: string` - How to render math symbols
- Plus all Text properties

#### Methods

**`setExpression(expr: string): MathText`**
Sets mathematical expression.

**`getExpression(): string`**
Gets current expression.

## Coordinate Systems

### Axes

2D coordinate axes with ticks, labels, and grid.

```typescript
class Axes implements VividObject {
  constructor(options?: AxesOptions)
}
```

#### Options
```typescript
interface AxesOptions {
  xRange?: [number, number]     // Default: [-5, 5]
  yRange?: [number, number]     // Default: [-3, 3]
  tickSpacing?: number          // Default: 1
  showGrid?: boolean            // Default: true
  gridColor?: Color             // Default: light gray
  axisColor?: Color             // Default: white
  labelFontSize?: number        // Default: 16
  showNumbers?: boolean         // Default: true
  origin?: Point2D              // Default: center of canvas
}
```

#### Properties
- `xRange: [number, number]` - X-axis range
- `yRange: [number, number]` - Y-axis range
- `tickSpacing: number` - Spacing between ticks
- `showGrid: boolean` - Whether to show grid
- `showNumbers: boolean` - Whether to show axis numbers

#### Methods

**`setRange(xRange: [number, number], yRange: [number, number]): Axes`**
Sets both axis ranges.

**`worldToCanvas(point: Point2D): Point2D`**
Converts world coordinates to canvas coordinates.

**`canvasToWorld(point: Point2D): Point2D`**
Converts canvas coordinates to world coordinates.

### Axes3D

3D coordinate system with perspective projection.

```typescript
class Axes3D implements VividObject {
  constructor(options?: Axes3DOptions)
}
```

#### Options
```typescript
interface Axes3DOptions {
  xRange?: [number, number]     // Default: [-3, 3]
  yRange?: [number, number]     // Default: [-3, 3]
  zRange?: [number, number]     // Default: [-3, 3]
  showGrid?: boolean            // Default: true
  gridColor?: Color             // Default: light gray
  axisColor?: Color             // Default: white
  labelFontSize?: number        // Default: 14
}
```

#### Properties
- `xRange: [number, number]` - X-axis range
- `yRange: [number, number]` - Y-axis range  
- `zRange: [number, number]` - Z-axis range
- Plus standard VividObject properties

## Function Plotting

### FunctionPlot

Plots mathematical functions on 2D coordinate system.

```typescript
class FunctionPlot implements VividObject {
  constructor(options: FunctionPlotOptions)
}
```

#### Options
```typescript
interface FunctionPlotOptions {
  func: (x: number) => number    // Required: function to plot
  xRange: [number, number]       // Required: domain
  color?: Color                  // Default: blue
  strokeWidth?: number           // Default: 2
  resolution?: number            // Default: 100 points
  discontinuityThreshold?: number // Default: 10 (gap detection)
}
```

#### Properties
- `func: (x: number) => number` - Function to plot
- `xRange: [number, number]` - Domain of function
- `resolution: number` - Number of points to evaluate
- `points: Point2D[]` - Calculated function points

#### Methods

**`setFunction(func: (x: number) => number): FunctionPlot`**
Changes the function being plotted.

**`setRange(xRange: [number, number]): FunctionPlot`**
Sets the domain range.

**`evaluate(x: number): number`**
Evaluates function at specific x value.

### Surface3D

Plots 3D surfaces from functions of two variables.

```typescript
class Surface3D implements VividObject {
  constructor(options: Surface3DOptions)
}
```

#### Options
```typescript
interface Surface3DOptions {
  func: (x: number, y: number) => number  // Required: z = f(x,y)
  xRange: [number, number]                // Required: x domain
  yRange: [number, number]                // Required: y domain
  color?: Color                           // Default: blue
  wireframe?: boolean                     // Default: false
  resolution?: number                     // Default: 20x20 grid
  opacity?: number                        // Default: 0.8
}
```

#### Properties
- `func: (x: number, y: number) => number` - Surface function
- `xRange: [number, number]` - X domain
- `yRange: [number, number]` - Y domain
- `wireframe: boolean` - Render as wireframe
- `vertices: Point3D[]` - Calculated surface vertices

## 3D Objects

### Vector3D

Renders 3D vectors with arrows.

```typescript
class Vector3D implements VividObject {
  constructor(components: Point3D, options?: Vector3DOptions)
}
```

#### Options
```typescript
interface Vector3DOptions {
  color?: Color              // Default: white
  strokeWidth?: number       // Default: 3
  arrowSize?: number         // Default: 0.2
  origin?: Point3D           // Default: { x: 0, y: 0, z: 0 }
  showComponents?: boolean   // Default: false
}
```

#### Properties
- `components: Point3D` - Vector components (x, y, z)
- `origin: Point3D` - Starting point of vector
- `magnitude: number` - Vector length (calculated)
- `direction: Point3D` - Unit direction vector (calculated)

#### Methods

**`setComponents(x: number, y: number, z: number): Vector3D`**
Sets vector components.

**`normalize(): Vector3D`**
Normalizes vector to unit length.

**`dot(other: Vector3D): number`**
Calculates dot product with another vector.

**`cross(other: Vector3D): Vector3D`**
Calculates cross product with another vector.

## Data Structures

### Matrix

Displays matrices with customizable formatting.

```typescript
class Matrix implements VividObject {
  constructor(options: MatrixOptions)
}
```

#### Options
```typescript
interface MatrixOptions {
  data: number[][]           // Required: matrix data
  elementSpacing?: number    // Default: 1.5
  fontSize?: number          // Default: 20
  color?: Color             // Default: white
  bracketStyle?: 'square' | 'round' | 'curly'  // Default: 'square'
  showBrackets?: boolean    // Default: true
}
```

#### Properties
- `data: number[][]` - Matrix data
- `rows: number` - Number of rows
- `cols: number` - Number of columns
- `elementSpacing: number` - Space between elements

#### Methods

**`setData(data: number[][]): Matrix`**
Updates matrix data.

**`getElement(row: number, col: number): number`**
Gets element at specific position.

**`setElement(row: number, col: number, value: number): Matrix`**
Sets element at specific position.

**`transpose(): Matrix`**
Returns transposed matrix.

### NumberLine

Interactive number line with markers.

```typescript
class NumberLine implements VividObject {
  constructor(options?: NumberLineOptions)
}
```

#### Options
```typescript
interface NumberLineOptions {
  range?: [number, number]      // Default: [-5, 5]
  tickSpacing?: number          // Default: 1
  length?: number               // Default: 10 units
  showNumbers?: boolean         // Default: true
  orientation?: 'horizontal' | 'vertical'  // Default: 'horizontal'
  color?: Color                 // Default: white
}
```

#### Properties
- `range: [number, number]` - Number line range
- `tickSpacing: number` - Spacing between ticks
- `orientation: string` - Line orientation
- `markers: NumberLineMarker[]` - Point markers on line

#### Methods

**`addMarker(value: number, options?: MarkerOptions): NumberLineMarker`**
Adds a marker at specific value.

**`removeMarker(marker: NumberLineMarker): void`**
Removes a marker.

**`setValue(marker: NumberLineMarker, value: number): void`**
Moves marker to new value.

### Graph

Visualizes graph data structures (nodes and edges).

```typescript
class Graph implements VividObject {
  constructor(options: GraphOptions)
}
```

#### Options
```typescript
interface GraphOptions {
  nodes: GraphNode[]            // Required: array of nodes
  edges: GraphEdge[]            // Required: array of edges
  nodeRadius?: number           // Default: 0.3
  nodeColor?: Color            // Default: light blue
  edgeColor?: Color            // Default: white
  edgeWidth?: number           // Default: 2
  showLabels?: boolean         // Default: true
  labelFontSize?: number       // Default: 16
  layout?: 'manual' | 'force' | 'circular'  // Default: 'manual'
}

interface GraphNode {
  id: string
  position: Point2D
  label?: string
  color?: Color
  radius?: number
}

interface GraphEdge {
  from: string                 // Node ID
  to: string                   // Node ID
  weight?: number
  color?: Color
  width?: number
  directed?: boolean           // Default: false
}
```

#### Properties
- `nodes: GraphNode[]` - Array of graph nodes
- `edges: GraphEdge[]` - Array of graph edges
- `layout: string` - Layout algorithm

#### Methods

**`addNode(node: GraphNode): void`**
Adds a new node to the graph.

**`removeNode(nodeId: string): void`**
Removes a node and its connected edges.

**`addEdge(edge: GraphEdge): void`**
Adds a new edge between nodes.

**`removeEdge(from: string, to: string): void`**
Removes an edge between two nodes.

**`getNode(id: string): GraphNode | undefined`**
Gets a node by its ID.

## Animation Classes

### Create

Animates object creation by scaling from 0 to full size.

```typescript
class Create implements Animation {
  constructor(target: VividObject, options?: AnimationOptions)
}
```

#### Options
```typescript
interface AnimationOptions {
  duration?: number             // Default: 1 second
  easing?: EasingFunction      // Default: ease.easeInOut
  startDelay?: number          // Default: 0
}
```

#### Properties
- `id: string` - Unique animation ID
- `target: VividObject` - Object being animated
- `duration: number` - Animation duration in seconds
- `completed: boolean` - Whether animation is finished
- `progress: number` - Animation progress (0-1)

### FadeIn / FadeOut

Animates opacity changes.

```typescript
class FadeIn implements Animation {
  constructor(target: VividObject, options?: AnimationOptions)
}

class FadeOut implements Animation {
  constructor(target: VividObject, options?: AnimationOptions)
}
```

Same properties and options as Create animation.

### Transform

Smoothly transforms object properties over time.

```typescript
class Transform implements Animation {
  constructor(target: VividObject, targetState: Partial<VividObject>, options?: TransformOptions)
}
```

#### Options
```typescript
interface TransformOptions extends AnimationOptions {
  transformProperties?: {
    position?: boolean        // Default: true
    scale?: boolean          // Default: true
    rotation?: boolean       // Default: true
    color?: boolean          // Default: true
    opacity?: boolean        // Default: true
  }
}
```

#### Usage
```typescript
// Move and scale object
scene.play(new Transform(circle, {
  transform: {
    translate: { x: 2, y: 1 },
    scale: { x: 1.5, y: 1.5 }
  }
}))

// Change color
scene.play(new Transform(circle, {
  color: { r: 1, g: 0, b: 0, a: 1 }
}))
```

### DrawText / EraseText

Animates text character by character.

```typescript
class DrawText implements Animation {
  constructor(textObject: Text | MathText, options?: DrawTextOptions)
}

class EraseText implements Animation {
  constructor(textObject: Text | MathText, options?: DrawTextOptions)
}
```

#### Options
```typescript
interface DrawTextOptions extends AnimationOptions {
  direction?: 'forward' | 'reverse'     // Default: 'forward'
  charactersPerSecond?: number         // Default: based on duration
}
```

### Motion Animations

#### Spin

Rotates object around its center.

```typescript
class Spin implements Animation {
  constructor(target: VividObject, rotations?: number, options?: MotionOptions)
}
```

#### Orbit

Moves object in circular path around another object.

```typescript
class Orbit implements Animation {
  constructor(target: VividObject, center: VividObject, options?: OrbitOptions)
}
```

#### Options
```typescript
interface OrbitOptions extends AnimationOptions {
  radius?: number              // Default: 2
  clockwise?: boolean          // Default: true
  rotations?: number          // Default: 1
}
```

### Animation Groups

#### AnimationGroup

Plays multiple animations simultaneously.

```typescript
class AnimationGroup implements Animation {
  constructor(animations: Animation[], options?: AnimationOptions)
}
```

#### Sequence

Plays animations one after another.

```typescript
class Sequence implements Animation {
  constructor(animations: Animation[], options?: SequenceOptions)
}
```

#### Options
```typescript
interface SequenceOptions {
  gap?: number                 // Default: 0 (no gap between animations)
}
```

## Updater System

### Updater

Provides continuous updates to objects.

```typescript
class Updater {
  constructor(updateFunction: UpdaterFunction, options?: UpdaterOptions)
}
```

#### Types
```typescript
type UpdaterFunction = (deltaTime: number) => void

interface UpdaterOptions {
  priority?: number            // Default: 0 (higher = earlier execution)
  condition?: UpdaterCondition // Function that returns boolean
  autoRemove?: boolean        // Default: false
}

type UpdaterCondition = () => boolean
```

#### Usage
```typescript
// Make circle follow mouse
const updater = new Updater(() => {
  circle.moveTo({ x: mouseX / 80, y: -mouseY / 80 })
})

scene.addUpdater(updater)
```

### ValueTracker

Tracks a numeric value that can be animated.

```typescript
class ValueTracker {
  constructor(initialValue: number)
}
```

#### Methods

**`getValue(): number`**
Gets current value.

**`setValue(value: number): void`**
Sets current value.

## Camera System

### Camera3D

Manages 3D perspective and view transformations.

```typescript
class Camera3D {
  constructor(canvas: HTMLCanvasElement)
}
```

#### Properties
- `position: Point3D` - Camera position
- `target: Point3D` - Look-at target
- `up: Point3D` - Up vector
- `fov: number` - Field of view in radians
- `near: number` - Near clipping plane
- `far: number` - Far clipping plane

#### Methods

**`setPosition(x: number, y: number, z: number): void`**
Sets camera position.

**`lookAt(x: number, y: number, z: number): void`**
Points camera at target.

**`enableControls(enabled: boolean): void`**
Enables/disables mouse controls.

**`project3D(point: Point3D): Point2D`**
Projects 3D point to 2D canvas coordinates.

## Utility Types

### Core Types

```typescript
interface Point2D {
  x: number
  y: number
}

interface Point3D {
  x: number
  y: number
  z: number
}

interface Color {
  r: number  // 0-1
  g: number  // 0-1
  b: number  // 0-1
  a: number  // 0-1 (alpha/opacity)
}

interface Transform2D {
  translate: Point2D
  scale: Point2D
  rotate: number  // radians
}
```

### Interfaces

```typescript
interface VividObject {
  id: string
  transform: Transform2D
  color: Color
  visible: boolean
  
  update(deltaTime: number): void
  render(ctx: CanvasRenderingContext2D): void
  getBounds(): { min: Point2D; max: Point2D }
  
  // Utility methods
  moveTo(position: Point2D): VividObject
  shift(offset: Point2D): VividObject
  scale(factor: number): VividObject
  rotate(angle: number): VividObject
}

interface Animation {
  id: string
  duration: number
  completed: boolean
  
  start?(): void
  update(deltaTime: number): void
  render?(ctx: CanvasRenderingContext2D): void
  reset?(): void
}
```

## Easing Functions

Pre-built easing functions for smooth animations.

```typescript
const ease = {
  linear: (t: number) => t,
  easeIn: (t: number) => t * t,
  easeOut: (t: number) => 1 - (1 - t) * (1 - t),
  easeInOut: (t: number) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  bounceOut: (t: number) => {
    if (t < 1 / 2.75) return 7.5625 * t * t
    if (t < 2 / 2.75) return 7.5625 * (t -= 1.5 / 2.75) * t + 0.75
    if (t < 2.5 / 2.75) return 7.5625 * (t -= 2.25 / 2.75) * t + 0.9375
    return 7.5625 * (t -= 2.625 / 2.75) * t + 0.984375
  }
}
```

## Constants

Common mathematical and positioning constants.

```typescript
const ORIGIN: Point2D = { x: 0, y: 0 }
const UP: Point2D = { x: 0, y: 1 }
const DOWN: Point2D = { x: 0, y: -1 }
const LEFT: Point2D = { x: -1, y: 0 }
const RIGHT: Point2D = { x: 1, y: 0 }

const PI = Math.PI
const TAU = 2 * Math.PI
const DEGREES = PI / 180
```

## Error Handling

Vivid provides clear error messages for common issues:

- **Canvas not found**: When canvas element doesn't exist
- **Invalid animation target**: When animation target is not a VividObject
- **Function evaluation errors**: When mathematical functions throw errors
- **Type validation**: When parameters don't match expected types

All errors are thrown as standard JavaScript Error objects with descriptive messages.