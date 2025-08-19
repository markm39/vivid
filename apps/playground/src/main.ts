import { 
  Scene, Circle, Text, Rectangle, Line, 
  Axes, Axes3D, FunctionPlot, MathFunctions, Vector3D, PolygonFromPoints, Surface3D,
  Create, FadeIn, FadeOut, Transform, Transforms, EasingFunctions, MathSymbols, 
  ORIGIN, UP, DOWN, LEFT, RIGHT, PI 
} from '@vivid/core'
import type { Point2D } from '@vivid/core'

// Get canvas elements
const canvas1 = document.getElementById('canvas1') as HTMLCanvasElement
const canvas2 = document.getElementById('canvas2') as HTMLCanvasElement
const log = document.getElementById('log') as HTMLDivElement

if (!canvas1 || !canvas2 || !log) {
  throw new Error('Required DOM elements not found')
}

// Create scenes
const scene1 = new Scene(canvas1)
const scene2 = new Scene(canvas2)

// Logging function
function addLog(message: string) {
  const div = document.createElement('div')
  div.textContent = `${new Date().toLocaleTimeString()}: ${message}`
  log.appendChild(div)
  log.scrollTop = log.scrollHeight
}

// Test functions
async function testCircleCreation() {
  addLog('Testing basic circle creation...')
  
  const circle = new Circle({
    radius: 1,
    color: '#ff0000',  // Bright red
    fillOpacity: 1.0,  // Fully opaque
    strokeWidth: 4
  })
  
  addLog(`Circle created: radius=${circle.radius}, visible=${circle.visible}`)
  addLog(`Circle position: x=${circle.transform.translate.x}, y=${circle.transform.translate.y}`)
  
  scene1.add(circle)
  addLog('Circle added to scene')
  
  // Test: Skip animation and just try to render the circle directly
  circle.visible = true
  addLog('Circle set to visible, forcing render...')
  
  // Force start the render loop without animation
  scene1.resume()
  
  addLog('Circle should now be visible!')
  
  addLog('Circle animation completed!')
}

async function testMultipleObjects() {
  addLog('Testing multiple objects...')
  
  const circles = [
    new Circle({ radius: 0.8, color: '#ef4444' }).move_to({x: -2, y: 1}),
    new Circle({ radius: 0.8, color: '#10b981' }).move_to({x: 0, y: 1}),
    new Circle({ radius: 0.8, color: '#f59e0b' }).move_to({x: 2, y: 1}),
    new Circle({ radius: 0.8, color: '#8b5cf6' }).move_to({x: -1, y: -1}),
    new Circle({ radius: 0.8, color: '#06b6d4' }).move_to({x: 1, y: -1})
  ]
  
  scene2.add(...circles)
  
  // Create all circles with slight delays
  for (let i = 0; i < circles.length; i++) {
    setTimeout(() => {
      scene2.play(new Create(circles[i]))
    }, i * 200)
  }
  
  addLog(`${circles.length} circles created with staggered timing!`)
}

async function testAnimations() {
  addLog('Testing advanced animations...')
  
  // Create a circle that will move around
  const movingCircle = new Circle({
    radius: 0.5,
    color: '#ec4899'
  })
  
  scene1.add(movingCircle)
  
  // Create the circle first
  await scene1.play(new Create(movingCircle))
  
  // Then move it around (for now, just change position directly)
  movingCircle.move_to({x: -2, y: 0})
  await scene1.wait(0.5)
  
  movingCircle.move_to({x: 2, y: 0})
  await scene1.wait(0.5)
  
  movingCircle.move_to({x: 0, y: 2})
  await scene1.wait(0.5)
  
  movingCircle.move_to({x: 0, y: -2})
  await scene1.wait(0.5)
  
  movingCircle.move_to(ORIGIN)
  
  // Test fade out
  await scene1.play(new FadeOut(movingCircle))
  
  addLog('Animation sequence completed!')
}

async function testTextAndShapes() {
  addLog('Testing text and geometric shapes...')
  
  // Clear scene2 first
  scene2.stop()
  
  // Create mathematical text with Unicode symbols
  const title = new Text(`Mathematical Visualization`, {
    fontSize: 32,
    color: '#3b82f6'
  }).move_to({x: 0, y: 2.5})
  
  const formula = new Text(`E = mc${MathSymbols.sup2}`, {
    fontSize: 24,
    color: '#10b981'
  }).move_to({x: 0, y: 1.5})
  
  const greekText = new Text(`${MathSymbols.pi} ${MathSymbols.approx} 3.14159...`, {
    fontSize: 20,
    color: '#f59e0b'
  }).move_to({x: 0, y: 0.5})
  
  // Create geometric shapes
  const rect = new Rectangle({
    width: 2,
    height: 1,
    color: '#8b5cf6',
    fillOpacity: 0.6
  }).move_to({x: -1.5, y: -0.5})
  
  const line = new Line(
    {x: -0.5, y: -1},
    {x: 0.5, y: -1.5},
    {
      color: '#ef4444',
      strokeWidth: 3
    }
  )
  
  const circle = new Circle({
    radius: 0.4,
    color: '#06b6d4'
  }).move_to({x: 1.5, y: -0.5})
  
  // Add all objects to scene
  scene2.add(title, formula, greekText, rect, line, circle)
  
  // Animate them in sequence
  await scene2.play(new FadeIn(title))
  await scene2.wait(0.3)
  
  await scene2.play(new FadeIn(formula))
  await scene2.wait(0.3)
  
  await scene2.play(new FadeIn(greekText))
  await scene2.wait(0.3)
  
  await scene2.play(new Create(rect), new Create(line), new Create(circle))
  
  addLog('Text and shapes demo completed!')
}

async function testFadeAnimations() {
  addLog('Testing fade animations...')
  
  const shapes = [
    new Circle({ radius: 0.6, color: '#ef4444' }).move_to({x: -2, y: 0}),
    new Rectangle({ width: 1.2, height: 1.2, color: '#10b981' }).move_to({x: 0, y: 0}),
    new Circle({ radius: 0.6, color: '#3b82f6' }).move_to({x: 2, y: 0})
  ]
  
  scene1.add(...shapes)
  
  // Fade in all shapes
  await scene1.play(...shapes.map(shape => new FadeIn(shape, { duration: 1.5 })))
  await scene1.wait(1)
  
  // Fade out one by one
  for (const shape of shapes) {
    await scene1.play(new FadeOut(shape, { duration: 0.8 }))
    await scene1.wait(0.2)
  }
  
  addLog('Fade animations completed!')
}

async function testAxesAndPlots() {
  addLog('Testing coordinate axes and function plots...')
  
  // Clear scene1 first
  scene1.stop()
  
  // Create coordinate axes
  const axes = new Axes({
    xMin: -4, xMax: 4,
    yMin: -3, yMax: 3,
    showGrid: true,
    showLabels: true
  })
  
  scene1.add(axes)
  await scene1.play(new Create(axes))
  await scene1.wait(0.5)
  
  // Plot some mathematical functions
  const quadratic = new FunctionPlot(MathFunctions.quadratic(0.5, 0, -2), {
    xMin: -4, xMax: 4,
    color: '#ef4444',
    strokeWidth: 3
  })
  
  const sine = new FunctionPlot(MathFunctions.sin(1.5, 1), {
    xMin: -4, xMax: 4,
    color: '#10b981',
    strokeWidth: 3
  })
  
  const exponential = new FunctionPlot(MathFunctions.exp(Math.E), {
    xMin: -2, xMax: 2,
    color: '#8b5cf6',
    strokeWidth: 3
  })
  
  scene1.add(quadratic, sine, exponential)
  
  // Animate function plots appearing
  await scene1.play(new Create(quadratic))
  await scene1.wait(0.3)
  await scene1.play(new Create(sine))
  await scene1.wait(0.3)
  await scene1.play(new Create(exponential))
  
  // Add function labels
  const labels = [
    new Text('y = 0.5x² - 2', { fontSize: 16, color: '#ef4444' }).move_to({ x: -2, y: 2.5 }),
    new Text('y = 1.5sin(x)', { fontSize: 16, color: '#10b981' }).move_to({ x: 0, y: 2.5 }),
    new Text('y = eˣ', { fontSize: 16, color: '#8b5cf6' }).move_to({ x: 2, y: 2.5 })
  ]
  
  scene1.add(...labels)
  await scene1.play(...labels.map(label => new FadeIn(label)))
  
  addLog('Mathematical function plots completed!')
}

async function test3DVisualization() {
  addLog('Testing 3D coordinate system and vectors...')
  
  // Clear scene2 first
  scene2.stop()
  
  // Create 3D axes
  const axes3d = new Axes3D({
    xMin: -2, xMax: 2,
    yMin: -2, yMax: 2,
    zMin: -2, zMax: 2,
    showGrid: true,
    showLabels: true
  })
  
  scene2.add(axes3d)
  await scene2.play(new Create(axes3d))
  await scene2.wait(0.5)
  
  // Create some 3D vectors
  const vectors = [
    new Vector3D({ x: 0, y: 0, z: 0 }, { x: 1.5, y: 1, z: 0.8 }, {
      color: '#ef4444',
      showComponents: true,
      strokeWidth: 4
    }),
    new Vector3D({ x: 0, y: 0, z: 0 }, { x: -1, y: 1.5, z: -0.5 }, {
      color: '#10b981',
      showComponents: true,
      strokeWidth: 4
    }),
    new Vector3D({ x: 0, y: 0, z: 0 }, { x: 0.5, y: -1, z: 1.8 }, {
      color: '#3b82f6',
      showComponents: true,
      strokeWidth: 4
    })
  ]
  
  // 3D projection is now fixed orthographic, no camera positioning needed
  
  scene2.add(...vectors)
  
  // Animate vectors appearing
  for (const vector of vectors) {
    await scene2.play(new Create(vector))
    await scene2.wait(0.4)
  }
  
  addLog('3D visualization completed!')
}

async function testCustomShapes() {
  addLog('Testing custom shapes from coordinate arrays...')
  
  // Clear scene1 first
  scene1.stop()
  
  // Create simple axes for reference
  const axes = new Axes({
    xMin: -3, xMax: 3,
    yMin: -3, yMax: 3,
    showGrid: true,
    gridOpacity: 0.2
  })
  scene1.add(axes)
  await scene1.play(new FadeIn(axes))
  
  // Create various custom shapes
  
  // 1. Regular pentagon
  const pentagon = PolygonFromPoints.regularPolygon(5, 1, { x: -2, y: 1.5 })
  pentagon.color = { r: 1, g: 0.4, b: 0.4, a: 1 }
  
  // 2. Star shape
  const star = PolygonFromPoints.star(0.8, 0.3, 6, { x: 0, y: 1.5 })
  star.color = { r: 1, g: 0.8, b: 0.2, a: 1 }
  
  // 3. Custom data plot (sine wave as polygon)
  const dataPoints = PolygonFromPoints.fromFunction(
    (x: number) => Math.sin(x * 2) * 0.8, 
    -2, 2, 50
  )
  dataPoints.move_to({ x: 2, y: -0.5 })
  dataPoints.color = { r: 0.2, g: 0.8, b: 0.2, a: 1 }
  
  // 4. Heart shape (parametric)
  const heartPoints: any[] = []
  for (let t = 0; t <= 2 * PI; t += 0.1) {
    const x = 16 * Math.pow(Math.sin(t), 3)
    const y = 13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t)
    heartPoints.push({ x: x * 0.03, y: y * 0.03 })
  }
  const heart = new PolygonFromPoints(heartPoints, {
    color: '#ec4899',
    fillOpacity: 0.6,
    closed: true
  })
  heart.move_to({ x: -2, y: -1.5 })
  
  // 5. Spiral shape
  const spiralPoints: any[] = []
  for (let t = 0; t <= 4 * PI; t += 0.2) {
    const r = 0.3 + t * 0.05
    spiralPoints.push({ 
      x: r * Math.cos(t), 
      y: r * Math.sin(t) 
    })
  }
  const spiral = new PolygonFromPoints(spiralPoints, {
    color: '#8b5cf6',
    closed: false,
    strokeWidth: 3,
    smooth: true
  })
  spiral.move_to({ x: 1, y: -1.5 })
  
  const shapes = [pentagon, star, dataPoints, heart, spiral]
  scene1.add(...shapes)
  
  // Animate shapes appearing one by one
  for (const shape of shapes) {
    await scene1.play(new Create(shape))
    await scene1.wait(0.4)
  }
  
  // Add labels
  const shapeLabels = [
    new Text('Pentagon', { fontSize: 12, color: '#ffffff' }).move_to({ x: -2, y: 0.8 }),
    new Text('Star', { fontSize: 12, color: '#ffffff' }).move_to({ x: 0, y: 0.8 }),
    new Text('Sine Plot', { fontSize: 12, color: '#ffffff' }).move_to({ x: 2, y: -1.2 }),
    new Text('Heart', { fontSize: 12, color: '#ffffff' }).move_to({ x: -2, y: -2.2 }),
    new Text('Spiral', { fontSize: 12, color: '#ffffff' }).move_to({ x: 1, y: -2.2 })
  ]
  
  scene1.add(...shapeLabels)
  await scene1.play(...shapeLabels.map(label => new FadeIn(label)))
  
  addLog('Custom shapes demonstration completed!')
}

async function testParametricCurves() {
  addLog('Testing parametric curves and advanced plots...')
  
  // Clear scene2 first
  scene2.stop()
  
  // Create axes
  const axes = new Axes({
    xMin: -3, xMax: 3,
    yMin: -3, yMax: 3,
    showGrid: true,
    gridOpacity: 0.3
  })
  scene2.add(axes)
  await scene2.play(new FadeIn(axes))
  
  // Create parametric curves using FunctionPlot
  const circle = new FunctionPlot(MathFunctions.circle(1.5), {
    parametric: MathFunctions.circle(1.5),
    tMin: 0, tMax: 2 * PI,
    color: '#ef4444',
    strokeWidth: 3
  })
  
  const ellipse = new FunctionPlot(MathFunctions.ellipse(2, 1), {
    parametric: MathFunctions.ellipse(2, 1),
    tMin: 0, tMax: 2 * PI,
    color: '#10b981',
    strokeWidth: 3
  })
  ellipse.move_to({ x: 0, y: -1 })
  
  const lissajous = new FunctionPlot(MathFunctions.lissajous(1.2, 1.2, 3, 2), {
    parametric: MathFunctions.lissajous(1.2, 1.2, 3, 2),
    tMin: 0, tMax: 2 * PI,
    color: '#8b5cf6',
    strokeWidth: 3
  })
  lissajous.move_to({ x: 0, y: 1 })
  
  const curves = [circle, ellipse, lissajous]
  scene2.add(...curves)
  
  // Animate curves appearing
  for (const curve of curves) {
    await scene2.play(new Create(curve))
    await scene2.wait(0.5)
  }
  
  // Add curve labels
  const curveLabels = [
    new Text('Circle: r = 1.5', { fontSize: 14, color: '#ef4444' }).move_to({ x: -2.2, y: 2.5 }),
    new Text('Ellipse: a=2, b=1', { fontSize: 14, color: '#10b981' }).move_to({ x: 0, y: 2.5 }),
    new Text('Lissajous: 3:2', { fontSize: 14, color: '#8b5cf6' }).move_to({ x: 2, y: 2.5 })
  ]
  
  scene2.add(...curveLabels)
  await scene2.play(...curveLabels.map(label => new FadeIn(label)))
  
  addLog('Parametric curves completed!')
}

async function testMorphingAnimations() {
  addLog('Testing morphing and transform animations...')
  
  // Clear scene1 first
  scene1.stop()
  
  // Create simple axes for reference
  const axes = new Axes({
    xMin: -3, xMax: 3,
    yMin: -3, yMax: 3,
    showGrid: true,
    gridOpacity: 0.2
  })
  scene1.add(axes)
  await scene1.play(new FadeIn(axes))
  
  // 1. Color morphing - create a circle that changes colors
  const colorCircle = new Circle({
    radius: 0.8,
    color: '#ef4444' // Start red
  }).move_to({ x: -2, y: 1.5 })
  
  scene1.add(colorCircle)
  await scene1.play(new Create(colorCircle))
  await scene1.wait(0.5)
  
  // Morph colors: red → green → blue → red
  await scene1.play(new Transform(colorCircle, { 
    color: { r: 0.1, g: 0.8, b: 0.1, a: 1 } // Green
  }, { duration: 1000, transformProperties: { color: true, position: false, scale: false, rotation: false, opacity: false, points: false } }))
  
  await scene1.play(new Transform(colorCircle, { 
    color: { r: 0.2, g: 0.4, b: 1, a: 1 } // Blue
  }, { duration: 1000, transformProperties: { color: true, position: false, scale: false, rotation: false, opacity: false, points: false } }))
  
  await scene1.play(new Transform(colorCircle, { 
    color: { r: 1, g: 0.4, b: 0.4, a: 1 } // Back to red
  }, { duration: 1000, transformProperties: { color: true, position: false, scale: false, rotation: false, opacity: false, points: false } }))
  
  // 2. Scale and position morphing
  const morphCircle = new Circle({
    radius: 0.5,
    color: '#8b5cf6'
  }).move_to({ x: 0, y: 1.5 })
  
  scene1.add(morphCircle)
  await scene1.play(new Create(morphCircle))
  await scene1.wait(0.3)
  
  // Use helper functions from Transforms
  await scene1.play(Transforms.scaleTo(morphCircle, 2, { 
    duration: 1500, 
    easing: EasingFunctions.easeOutBounce 
  }))
  
  await scene1.play(Transforms.moveTo(morphCircle, { x: 2, y: 1.5 }, {
    duration: 1000,
    easing: EasingFunctions.easeInOutCubic
  }))
  
  await scene1.play(Transforms.scaleTo(morphCircle, 0.5, { 
    duration: 800, 
    easing: EasingFunctions.easeInOutQuad 
  }))
  
  // 3. Shape morphing - triangle to square
  const triangle = PolygonFromPoints.regularPolygon(3, 1, { x: -2, y: -1 })
  triangle.color = { r: 1, g: 0.6, b: 0.2, a: 1 }
  
  scene1.add(triangle)
  await scene1.play(new Create(triangle))
  await scene1.wait(0.5)
  
  // Morph triangle into square
  const squarePoints = PolygonFromPoints.regularPolygon(4, 1, { x: 0, y: 0 }).points
  await scene1.play(Transforms.morphTo(triangle, squarePoints, {
    duration: 2000,
    easing: EasingFunctions.easeInOutCubic
  }))
  
  await scene1.wait(0.5)
  
  // Morph square into pentagon
  const pentagonPoints = PolygonFromPoints.regularPolygon(5, 1, { x: 0, y: 0 }).points
  await scene1.play(Transforms.morphTo(triangle, pentagonPoints, {
    duration: 2000,
    easing: EasingFunctions.easeInOutCubic
  }))
  
  // 4. Complex multi-property transform
  const complexShape = new Rectangle({
    width: 1,
    height: 1,
    color: '#10b981'
  }).move_to({ x: 2, y: -1 })
  
  scene1.add(complexShape)
  await scene1.play(new Create(complexShape))
  await scene1.wait(0.3)
  
  // Transform everything at once: position, scale, rotation, and color
  await scene1.play(new Transform(complexShape, {
    transform: {
      translate: { x: 0, y: -1 },
      scale: { x: 1.5, y: 0.5 },
      rotate: Math.PI / 4 // 45 degrees
    },
    color: { r: 0.9, g: 0.3, b: 0.9, a: 1 } // Purple
  }, {
    duration: 2500,
    easing: EasingFunctions.easeInOutElastic
  }))
  
  // Add labels
  const morphLabels = [
    new Text('Color Morph', { fontSize: 12, color: '#ffffff' }).move_to({ x: -2, y: 0.8 }),
    new Text('Scale & Move', { fontSize: 12, color: '#ffffff' }).move_to({ x: 2, y: 0.8 }),
    new Text('Shape Morph', { fontSize: 12, color: '#ffffff' }).move_to({ x: -2, y: -2.2 }),
    new Text('Complex Transform', { fontSize: 12, color: '#ffffff' }).move_to({ x: 0, y: -2.2 })
  ]
  
  scene1.add(...morphLabels)
  await scene1.play(...morphLabels.map(label => new FadeIn(label)))
  
  addLog('Morphing animations completed!')
}

async function testCollatzConjecture() {
  addLog('Visualizing Collatz Conjecture sequences...')
  
  // Clear scene1 first
  scene1.stop()
  
  // Create axes for the Collatz visualization
  const axes = new Axes({
    xMin: 0, xMax: 30,
    yMin: 0, yMax: 50,
    showGrid: true,
    gridOpacity: 0.3,
    showLabels: true
  })
  
  scene1.add(axes)
  await scene1.play(new Create(axes))
  
  // Title
  const title = new Text('Collatz Conjecture Sequences', {
    fontSize: 16,
    color: '#3b82f6'
  }).move_to({ x: 0, y: 1.8 })
  
  scene1.add(title)
  await scene1.play(new FadeIn(title))
  
  // Function to generate Collatz sequence
  function generateCollatzSequence(n: number): Point2D[] {
    const sequence: Point2D[] = []
    let current = n
    let step = 0
    
    sequence.push({ x: step, y: current })
    
    while (current !== 1 && step < 25) {
      step++
      if (current % 2 === 0) {
        current = current / 2
      } else {
        current = 3 * current + 1
      }
      sequence.push({ x: step, y: Math.min(current, 50) }) // Cap at 50 for visibility
    }
    
    return sequence
  }
  
  // Visualize several starting numbers with smaller, more interesting sequences
  const startingNumbers = [3, 5, 7, 9, 11]
  const colors = ['#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899']
  
  for (let i = 0; i < startingNumbers.length; i++) {
    const n = startingNumbers[i]
    const points = generateCollatzSequence(n)
    
    // Create the sequence as connected line segments
    const sequencePlot = new PolygonFromPoints(points, {
      color: colors[i],
      strokeWidth: 2,
      closed: false,
      fillOpacity: 0
    })
    
    scene1.add(sequencePlot)
    await scene1.play(new Create(sequencePlot))
    
    // Add label for starting number
    const label = new Text(`n=${n}`, {
      fontSize: 12,
      color: colors[i]
    }).move_to({ x: -2.5 + i * 0.8, y: -2.5 })
    
    scene1.add(label)
    await scene1.play(new FadeIn(label))
    
    await scene1.wait(0.3)
  }
  
  // Add explanation
  const explanation = new Text('All sequences eventually reach 1', {
    fontSize: 14,
    color: '#ffffff'
  }).move_to({ x: 0, y: -2.8 })
  
  scene1.add(explanation)
  await scene1.play(new FadeIn(explanation))
  
  addLog('Collatz conjecture visualization completed!')
}

async function test3DGradientDescent() {
  addLog('Visualizing 3D Gradient Descent...')
  
  // Clear scene2 first
  scene2.stop()
  
  // Create 3D axes with better range
  const axes3d = new Axes3D({
    xMin: -2, xMax: 2,
    yMin: -2, yMax: 2,
    zMin: 0, zMax: 4,
    showGrid: false, // Turn off grid for cleaner look
    showLabels: true
  })
  
  scene2.add(axes3d)
  await scene2.play(new Create(axes3d))
  
  // Title
  const title = new Text('3D Gradient Descent: f(x,y) = x² + y²', {
    fontSize: 16,
    color: '#3b82f6'
  }).move_to({ x: 0, y: 2.2 })
  
  scene2.add(title)
  await scene2.play(new FadeIn(title))
  
  // Simple paraboloid function: f(x,y) = x² + y²
  const objectiveFunction = (x: number, y: number) => x*x + y*y
  
  // Gradient: ∇f = [2x, 2y]
  const gradient = (x: number, y: number) => ({
    x: 2*x,
    y: 2*y
  })
  
  // Create surface mesh points to show the function
  const surfaceVectors: Vector3D[] = []
  for (let x = -1.5; x <= 1.5; x += 0.5) {
    for (let y = -1.5; y <= 1.5; y += 0.5) {
      const z = objectiveFunction(x, y)
      if (z <= 3) { // Only reasonable heights
        const surfacePoint = new Vector3D(
          { x: 0, y: 0, z: 0 },
          { x, y, z },
          {
            color: '#94a3b8',
            strokeWidth: 1,
            arrowSize: 0.05
          }
        )
        surfaceVectors.push(surfacePoint)
        scene2.add(surfacePoint)
      }
    }
  }
  
  // Show surface points quickly
  await scene2.play(...surfaceVectors.map(v => new Create(v)))
  await scene2.wait(0.8)
  
  // Gradient descent path
  let x = 1.4, y = 1.2 // Starting point
  const learningRate = 0.3
  const pathPoints: { x: number, y: number, z: number }[] = []
  
  // Generate descent path
  for (let step = 0; step < 6; step++) {
    const z = objectiveFunction(x, y)
    pathPoints.push({ x, y, z })
    
    const grad = gradient(x, y)
    x = x - learningRate * grad.x
    y = y - learningRate * grad.y
    
    // Stop if we're close to minimum
    if (Math.abs(x) < 0.1 && Math.abs(y) < 0.1) break
  }
  
  // Draw the descent path as connected 3D vectors
  for (let i = 0; i < pathPoints.length; i++) {
    const point = pathPoints[i]
    
    // Point on the surface
    const pathPoint = new Vector3D(
      { x: 0, y: 0, z: 0 },
      { x: point.x, y: point.y, z: point.z },
      {
        color: i === 0 ? '#ef4444' : i === pathPoints.length - 1 ? '#22c55e' : '#f59e0b',
        strokeWidth: 6,
        arrowSize: 0.15
      }
    )
    
    scene2.add(pathPoint)
    await scene2.play(new Create(pathPoint))
    
    // Show gradient direction at this point (every other step)
    if (i < pathPoints.length - 1 && i % 2 === 0) {
      const grad = gradient(point.x, point.y)
      const gradLength = Math.sqrt(grad.x * grad.x + grad.y * grad.y)
      
      if (gradLength > 0.1) {
        const gradientVector = new Vector3D(
          { x: point.x, y: point.y, z: point.z },
          { 
            x: point.x - (grad.x / gradLength) * 0.4, 
            y: point.y - (grad.y / gradLength) * 0.4, 
            z: point.z 
          },
          {
            color: '#8b5cf6',
            strokeWidth: 3,
            arrowSize: 0.1
          }
        )
        
        scene2.add(gradientVector)
        await scene2.play(new Create(gradientVector))
      }
    }
    
    await scene2.wait(0.8)
  }
  
  // Add labels
  const labels = [
    new Text('Red: Start', { fontSize: 12, color: '#ef4444' }).move_to({ x: -2.2, y: -2.2 }),
    new Text('Purple: ∇f', { fontSize: 12, color: '#8b5cf6' }).move_to({ x: 0, y: -2.2 }),
    new Text('Green: End', { fontSize: 12, color: '#22c55e' }).move_to({ x: 2.2, y: -2.2 }),
    new Text(`Converged in ${pathPoints.length} steps`, { fontSize: 12, color: '#ffffff' }).move_to({ x: 0, y: -2.6 })
  ]
  
  scene2.add(...labels)
  await scene2.play(...labels.map(label => new FadeIn(label)))
  
  addLog('3D Gradient descent visualization completed!')
}

function clearAll() {
  // Stop both scenes
  scene1.stop()
  scene2.stop()
  
  // Clear objects (we'll need to implement this)
  // For now, just refresh the page
  addLog('Clearing all animations...')
  setTimeout(() => {
    location.reload()
  }, 500)
}

function toggleCameraLock() {
  // Toggle camera lock for both scenes
  scene1.toggleVerticalLock()
  scene2.toggleVerticalLock()
  
  const isLocked = scene1.isVerticalRotationLocked()
  const button = document.getElementById('toggle-camera-lock')
  
  if (button) {
    button.textContent = isLocked ? '🔒 Locked (Horizontal Only)' : '🔓 Unlocked (Free Rotation)'
  }
  
  addLog(`Camera rotation ${isLocked ? 'locked to horizontal' : 'unlocked (free rotation)'}`)
}

// Event listeners
document.getElementById('test-circle')?.addEventListener('click', testCircleCreation)
document.getElementById('test-multiple')?.addEventListener('click', testMultipleObjects)
document.getElementById('test-animation')?.addEventListener('click', testAnimations)
document.getElementById('test-text-shapes')?.addEventListener('click', testTextAndShapes)
document.getElementById('test-fade')?.addEventListener('click', testFadeAnimations)
document.getElementById('test-axes-plots')?.addEventListener('click', testAxesAndPlots)
document.getElementById('test-3d')?.addEventListener('click', test3DVisualization)
document.getElementById('test-custom-shapes')?.addEventListener('click', testCustomShapes)
document.getElementById('test-parametric')?.addEventListener('click', testParametricCurves)
document.getElementById('test-morphing')?.addEventListener('click', testMorphingAnimations)
document.getElementById('test-collatz')?.addEventListener('click', testCollatzConjecture)
document.getElementById('test-gradient')?.addEventListener('click', test3DGradientDescent)
document.getElementById('test-simple-collatz')?.addEventListener('click', testSimpleCollatz)
document.getElementById('test-simple-3d')?.addEventListener('click', testSimple3DSurface)
document.getElementById('toggle-camera-lock')?.addEventListener('click', toggleCameraLock)
document.getElementById('clear')?.addEventListener('click', clearAll)

// Initial setup
addLog('Vivid playground initialized')
addLog('Canvas 1: Ready for basic tests')
addLog('Canvas 2: Ready for multiple object tests')

async function testSimple3DSurface() {
  addLog('Testing simple 3D surface plotting...')
  
  // Clear scene2
  scene2.stop()
  
  // Create 3D axes
  const axes = new Axes3D({
    xMin: -2, xMax: 2,
    yMin: -2, yMax: 2,
    zMin: 0, zMax: 4,
    showGrid: false,
    showLabels: true
  }).move_to({ x: 0, y: -1.5 })
  
  scene2.add(axes)
  await scene2.play(new Create(axes))
  
  // Title
  const title = new Text('3D Surface: f(x,y) = x² + y²', {
    fontSize: 16,
    color: '#3b82f6'
  }).move_to({ x: 0, y: 2 })
  
  scene2.add(title)
  await scene2.play(new FadeIn(title))
  
  // Create 3D surface
  const surface = new Surface3D(
    (x: number, y: number) => x*x + y*y,  // Simple paraboloid
    {
      xMin: -1.5,
      xMax: 1.5,
      yMin: -1.5,
      yMax: 1.5,
      resolution: 15,
      color: '#10b981',
      wireframe: true,
      strokeWidth: 1
    }
  ).move_to({ x: 0, y: -1.5 })
  
  scene2.add(surface)
  await scene2.play(new Create(surface))
  
  // Gradient descent on the surface
  await scene2.wait(1)
  
  // Gradient function for f(x,y) = x² + y²
  const gradient = (x: number, y: number) => ({
    x: 2 * x,
    y: 2 * y
  })
  
  // Starting point
  let x = 1.2
  let y = 0.8
  const learningRate = 0.2
  const steps = 8
  
  // Track the path points
  let gradientVectors: Vector3D[] = []

  // Animate gradient descent
  for (let step = 0; step < steps; step++) {
    const currentZ = x*x + y*y
    
    // Show gradient vector at current position
    const grad = gradient(x, y)
    const gradLength = Math.sqrt(grad.x * grad.x + grad.y * grad.y)
    
    if (gradLength > 0.01) {
      // Gradient vector pointing downward (negative gradient)
      const gradientVector = new Vector3D(
        { x: x, y: y, z: currentZ },
        { 
          x: x - grad.x * 0.2, 
          y: y - grad.y * 0.2, 
          z: currentZ - (grad.x * 0.2 * 2*x + grad.y * 0.2 * 2*y) 
        },
        {
          color: '#f59e0b',
          strokeWidth: 3,
          arrowSize: 0.15
        }
      )
      
      scene2.add(gradientVector)
      gradientVectors.push(gradientVector)

      await scene2.play(new Create(gradientVector))
      await scene2.wait(0.8)
      
      // Update position
      x = x - learningRate * grad.x
      y = y - learningRate * grad.y
      const newZ = x*x + y*y
      

  
      
      // Stop if we're close enough to minimum
      if (Math.abs(x) < 0.1 && Math.abs(y) < 0.1) break
    }
    
    await scene2.wait(0.5)
  }

  for (const vec of gradientVectors) {
    // Fade out gradient vector
    await scene2.play(new FadeOut(vec))
  }

  // Add final point marker at minimum
  const endPoint = new Vector3D(
    { x: 0, y: 0, z: 0 },
    { x: x, y: y, z: x*x + y*y },
    {
      color: '#22c55e',
      strokeWidth: 8,
      arrowSize: 0.3
    }
  )
  
  scene2.add(endPoint)
  await scene2.play(new Create(endPoint))
  
  // Add labels
  const descentLabel = new Text('Gradient Descent Path', {
    fontSize: 14,
    color: '#ffffff'
  }).move_to({ x: 0, y: -2.5 })
  
  scene2.add(descentLabel)
  await scene2.play(new FadeIn(descentLabel))
  
  addLog('3D Surface with gradient descent completed!')
}

async function testSimpleCollatz() {
  addLog('Testing simple Collatz visualization...')
  
  // Clear scene1
  scene1.stop()
  
  // Create simple 2D axes
  const axes = new Axes({
    xMin: 0, xMax: 15,
    yMin: 0, yMax: 20,
    showGrid: true,
    gridOpacity: 0.3,
    showLabels: true
  })
  
  scene1.add(axes)
  await scene1.play(new Create(axes))
  
  // Title
  const title = new Text('Collatz Conjecture: n=7', {
    fontSize: 16,
    color: '#3b82f6'
  }).move_to({ x: 0, y: 1.5 })
  
  scene1.add(title)
  await scene1.play(new FadeIn(title))
  
  // Generate Collatz sequence for n=7: 7 → 22 → 11 → 34 → 17 → 52 → 26 → 13 → 40 → 20 → 10 → 5 → 16 → 8 → 4 → 2 → 1
  const sequence = [7, 22, 11, 34, 17, 52, 26, 13, 40, 20, 10, 5, 16, 8, 4, 2, 1]
  const points: Point2D[] = sequence.map((value, step) => ({ x: step, y: Math.min(value, 20) }))
  
  // Plot the sequence
  const plot = new PolygonFromPoints(points, {
    color: '#ef4444',
    strokeWidth: 3,
    closed: false,
    fillOpacity: 0,
    showPoints: true,
    pointSize: 6,
    pointColor: '#dc2626'
  })
  
  scene1.add(plot)
  await scene1.play(new Create(plot))
  
  // Add explanation
  const explanation = new Text('7→22→11→34→17→...→4→2→1', {
    fontSize: 12,
    color: '#ffffff'
  }).move_to({ x: 0, y: -1.8 })
  
  scene1.add(explanation)
  await scene1.play(new FadeIn(explanation))
  
  addLog('Simple Collatz visualization completed!')
}

// Test basic functionality on load  
setTimeout(() => {
  addLog('Running simple Collatz test...')
  testSimpleCollatz()
}, 500)

setTimeout(() => {
  addLog('Running simple 3D surface test...')
  testSimple3DSurface()
}, 2000)