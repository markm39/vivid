import { 
  Scene, Circle, MathText, Line, 
  Axes, Axes3D, FunctionPlot, ParametricSurface3D,
  Create, FadeIn, FadeOut, Transform, DrawText,
  Flash, PolygonFromPoints,
  PI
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
let scene1 = new Scene(canvas1)
let scene2 = new Scene(canvas2)

// Logging function
function addLog(message: string) {
  const div = document.createElement('div')
  div.textContent = `${new Date().toLocaleTimeString()}: ${message}`
  log.appendChild(div)
  log.scrollTop = log.scrollHeight
}

// ============ EXAMPLE 1: GRADIENT DESCENT ============
async function gradientDescentDemo() {
  addLog('🎯 Running Gradient Descent Visualization...')
  
  // Clear and set up scene
  scene1.stop()
  // Remove all objects manually since clear() is private
  
  // Create coordinate system - shifted down to center the parabola better
  const axes = new Axes({
    xMin: -3, xMax: 3,
    yMin: 0, yMax: 3,  // Shifted down by 1 unit to center the action
    showGrid: true
  })

  // Objective function: f(x) = x² + 0.5x + 1
  const objectiveFunc = new FunctionPlot(
    (x: number) => x * x + 0.5 * x + 1,
    {
      xMin: -3, xMax: 3,
      color: { r: 0.3, g: 0.7, b: 1, a: 1 },
      strokeWidth: 3
    }
  )
  
  // Title using MathText with proper LaTeX for better formula rendering
  const title = new MathText('\\text{Gradient Descent: } f(x) = x^2 + 0.5x + 1')
  title.move_to({ x: 0, y: 0.5 })  // Adjusted for new coordinate system
  title.setFontSize(20)
  
  // Move the entire coordinate system down on the canvas
  axes.move_to({ x: 0, y: -1.5 })
  
  // Associate the function plot with the axes so it moves with them
  objectiveFunc.setCoordinateSystem(axes)
  
  // Associate the title with the axes as well
  title.setCoordinateSystem(axes)
  
  scene1.add(axes)
  scene1.add(objectiveFunc)
  scene1.add(title)
  
  await scene1.play(new Create(axes, { duration: 1 }))
  await scene1.play(new Create(objectiveFunc, { duration: 1.5 }))
  await scene1.play(new FadeIn(title))
  
  // Gradient descent parameters
  let x = 2.5 // Starting point
  const learningRate = 0.3
  const steps = 8
  
  // Create moving point and associate it with the coordinate system
  const point = new Circle({
    radius: 0.15,
    color: { r: 1, g: 0.2, b: 0.2, a: 1 }
  })
  point.setCoordinateSystem(axes)
  
  // Current value display using MathText for better rendering
  const valueDisplay = new MathText(`x = ${x.toFixed(2)}, f(x) = ${(x*x + 0.5*x + 1).toFixed(2)}`)
  valueDisplay.move_to({ x: 0, y: -0.7 })  // Adjusted for new coordinate system
  valueDisplay.setCoordinateSystem(axes)
  valueDisplay.setFontSize(16)
  
  scene1.add(point)
  scene1.add(valueDisplay)
  
  // Start gradient descent
  for (let step = 0; step < steps; step++) {
    const y = x * x + 0.5 * x + 1
    point.move_to({ x, y })
    valueDisplay.setText(`\\text{Step } ${step + 1}\\text{: } x = ${x.toFixed(2)}, f(x) = ${y.toFixed(2)}`)
    
    if (step === 0) {
      await scene1.play(new Create(point))
      await scene1.play(new FadeIn(valueDisplay))
    }
    
    // Show gradient arrow
    const gradient = 2 * x + 0.5 // df/dx = 2x + 0.5
    const gradientArrow = new Line(
      { x, y },
      { x: x - gradient * 0.3, y },
      {
        color: { r: 1, g: 0.5, b: 0, a: 1 },
        strokeWidth: 4
      }
    )
    gradientArrow.setCoordinateSystem(axes)
    
    scene1.add(gradientArrow)
    await scene1.play(new Create(gradientArrow, { duration: 0.5 }))
    
    // Update x using gradient descent
    const newX = x - learningRate * gradient
    const newY = newX * newX + 0.5 * newX + 1
    
    // Move point to new position
    await scene1.play(new Transform(point, {
      transform: { 
        translate: { x: newX, y: newY },
        scale: { x: 1, y: 1 },
        rotate: 0
      }
    }, { duration: 0.8 }))
    
    // Remove gradient arrow
    await scene1.play(new FadeOut(gradientArrow, { duration: 0.3 }))
    scene1.remove(gradientArrow)
    
    x = newX
    
    // Check for convergence
    if (Math.abs(gradient) < 0.1) {
      const convergedText = new MathText('\\text{✓ Converged!}')
      convergedText.move_to({ x: -2, y: -0.7 })  // Adjusted for new coordinate system
      convergedText.setCoordinateSystem(axes)
      scene1.add(convergedText)
      await scene1.play(new FadeOut(valueDisplay))
      await scene1.play(new FadeOut(title))
      await new Promise(resolve => setTimeout(resolve, 500))

      await scene1.play(new FadeIn(convergedText))
      break
    }
    
    await new Promise(resolve => setTimeout(resolve, 800))
  }
  
  // Final flash on minimum
  await scene1.play(new Flash(point))
  
  addLog('✅ Gradient Descent demo completed!')
}

// ============ EXAMPLE 2: 3D TORUS WITH ROTATION ============
async function torusDemo() {
  addLog('🌪️ Running 3D Torus Animation...')
  
  // Clear scene2
  scene2.stop()
  // Remove all objects manually since clear() is private
  
  // Create 3D coordinate system
  const axes3d = new Axes3D({
    xMin: -3, xMax: 3,
    yMin: -3, yMax: 3,
    zMin: -2, zMax: 2,
    showGrid: false
  })
  
  // Title
  const title = new MathText('\\text{3D Parametric Torus}')
  title.move_to({ x: 0, y: 2.8 })
  title.setFontSize(24)
  
  scene2.add(axes3d)
  scene2.add(title)
  
  await scene2.play(new Create(axes3d, { duration: 1 }))
  await scene2.play(new FadeIn(title))
  
  // Create a proper 3D torus using the new ParametricSurface3D class
  const R = 1.5 // Major radius  
  const r = 0.6 // Minor radius
  
  // Create the torus surface using parametric equations
  const torus = new ParametricSurface3D(
    (u: number, v: number) => {
      // Standard torus parametric equations:
      // x = (R + r*cos(v)) * cos(u)
      // y = (R + r*cos(v)) * sin(u) 
      // z = r * sin(v)
      return {
        x: (R + r * Math.cos(v)) * Math.cos(u),
        y: (R + r * Math.cos(v)) * Math.sin(u),
        z: r * Math.sin(v)
      }
    },
    {
      uMin: 0, uMax: 2 * PI,     // u goes around the major circle
      vMin: 0, vMax: 2 * PI,     // v goes around the minor circle
      uResolution: 24,            // Higher resolution for smooth torus
      vResolution: 16,
      color: { r: 0.3, g: 0.7, b: 1, a: 1 },
      wireframe: false,           // Show as solid surface with mesh
      showMesh: true,             // Show the wireframe mesh
      strokeWidth: 1,
      fillOpacity: 0.6
    }
  )
  
  scene2.add(torus)
  
  // Add equation display with proper LaTeX math notation
  const equation = new MathText('\\text{Torus: } \\begin{cases} x = (R + r\\cos v)\\cos u \\\\\\\\ y = (R + r\\cos v)\\sin u \\\\\\\\ z = r\\sin v \\end{cases}')
  equation.move_to({ x: -3, y: -3 })
  equation.setFontSize(16)
  equation.setCoordinateSystem(axes3d)
  
  scene2.add(equation)
  await scene2.play(new DrawText(equation, { duration: 2 }))
  
  // Animate the torus creation and rotation
  await scene2.play(new Create(torus, { duration: 2 }))
  
  // Rotate the torus to show its 3D nature
  for (let i = 0; i < 50; i++) {
    // Orbit the camera around the torus
    const angle = i * 0.1
    torus.orbitCamera(angle, Math.PI / 4, 6)
    await new Promise(resolve => setTimeout(resolve, 100))
  }
  
  addLog('✅ 3D Torus demo completed!')
}

// ============ EXAMPLE 3: FOURIER SERIES VISUALIZATION ============
async function fourierSeriesDemo() {
  addLog('🌊 Running Fourier Series Visualization...')
  
  // Clear scene1
  scene1.stop()
  // Remove all objects manually since clear() is private
  
  // Create axes for the visualization
  const axes = new Axes({
    xMin: -PI, xMax: PI,
    yMin: -1.5, yMax: 1.5,
    showGrid: true,
    showLabels: false
  })
  
  // Target square wave
  const squareWave = new FunctionPlot(
    (x: number) => Math.sin(x) > 0 ? 1 : -1,
    {
      xMin: -PI, xMax: PI,
      color: { r: 1, g: 0.3, b: 0.3, a: 0.6 },
      strokeWidth: 2
    }
  )
  
  // Title
  const title = new MathText('\\text{Fourier Series Approximation of Square Wave}')
  title.move_to({ x: -1.5, y: 1.7 })
  title.setCoordinateSystem(axes)
  
  // Terms counter
  const termCounter = new MathText('\\text{Terms: } 1')
  termCounter.move_to({ x: -2.5, y: -2 })
  termCounter.setCoordinateSystem(axes)
  
  scene1.add(axes)
  scene1.add(squareWave)
  scene1.add(title)
  scene1.add(termCounter)
  
  await scene1.play(new Create(axes))
  await scene1.play(new Create(squareWave))
  await scene1.play(new FadeIn(title))
  await scene1.play(new FadeIn(termCounter))
  
  // Fourier series approximation
  let nTerms = 1
  
  const fourierSeries = new FunctionPlot(
    (x: number) => {
      let sum = 0
      // Square wave Fourier series: (4/π) * Σ(sin((2k-1)x)/(2k-1))
      for (let k = 1; k <= nTerms; k++) {
        sum += (4 / PI) * Math.sin((2*k - 1) * x) / (2*k - 1)
      }
      return sum
    },
    {
      xMin: -PI, xMax: PI,
      color: { r: 0.2, g: 0.8, b: 1, a: 1 },
      strokeWidth: 3
    }
  )
  
  scene1.add(fourierSeries)
  await scene1.play(new Create(fourierSeries))
  
  // Update display based on number of terms
  scene1.addUpdater(() => {
    termCounter.setText(`\\text{Terms: } ${nTerms}`)
  })
  
  // Animate increasing terms
  for (let i = 1; i <= 15; i++) {
    nTerms = i
    
    // Update the Fourier series function with new number of terms
    fourierSeries.updateFunction((x: number) => {
      let sum = 0
      // Square wave Fourier series: (4/π) * Σ(sin((2k-1)x)/(2k-1))
      for (let k = 1; k <= nTerms; k++) {
        sum += (4 / PI) * Math.sin((2*k - 1) * x) / (2*k - 1)
      }
      return sum
    })
    
    await new Promise(resolve => setTimeout(resolve, 500))
  }
  
  // Show individual harmonic
  const harmonic = new FunctionPlot(
    (x: number) => (4 / PI) * Math.sin(x),
    {
      xMin: -PI, xMax: PI,
      color: { r: 1, g: 0.8, b: 0.2, a: 0.8 },
      strokeWidth: 2
    }
  )
  
  scene1.add(harmonic)
  await scene1.play(new Create(harmonic, { duration: 1 }))
  
  // Show different harmonics
  for (let k = 1; k <= 7; k += 2) {
    await new Promise(resolve => setTimeout(resolve, 800))
  }
  
  await scene1.play(new FadeOut(harmonic))
  
  addLog('✅ Fourier Series demo completed!')
}

// ============ EXAMPLE 4: COMPLEX MANDELBROT SET VISUALIZATION ============
async function mandelbrotDemo() {
  addLog('🎨 Generating Mandelbrot Set Fractal...')
  
  // Clear scene2
  scene2.stop()
  // Remove all objects manually since clear() is private
  
  // Create coordinate system for complex plane
  const axes = new Axes({
    xMin: -2.5, xMax: 1.5,
    yMin: -2, yMax: 2,
    showGrid: true,
    axisColor: {r: 0, g: 0, b: 0, a: 0},
    tickColor: {r: 0, g: 0, b: 0, a: 0},
    gridColor: {r: 0, g: 0, b: 0, a: 0},
    showLabels: false,
  })
  
  const title = new MathText('\\text{Mandelbrot Set: } z_{n+1} = z_n^2 + c')
  title.move_to({ x: -1.5, y: 2.1 })
  title.setCoordinateSystem(axes)
  
  scene2.add(axes)
  scene2.add(title)
  
  await scene2.play(new Create(axes, { duration: 1 }))
  await scene2.play(new FadeIn(title))
  
  // Mandelbrot iteration function
  function mandelbrotIterations(cx: number, cy: number, maxIter: number = 50): number {
    let zx = 0, zy = 0
    let iteration = 0
    
    while (zx * zx + zy * zy <= 4 && iteration < maxIter) {
      const temp = zx * zx - zy * zy + cx
      zy = 2 * zx * zy + cy
      zx = temp
      iteration++
    }
    
    return iteration
  }
  
  // Generate fractal points with colors
  const resolution = 60 // Lower for performance
  const maxIterations = 30
  const fractalPoints: any[] = []
  
  addLog('Computing fractal iterations...')
  
  for (let i = 0; i < resolution; i++) {
    for (let j = 0; j < resolution; j++) {
      const cx = -2.5 + (i / resolution) * 4
      const cy = -2 + (j / resolution) * 4
      
      const iterations = mandelbrotIterations(cx, cy, maxIterations)
      
      // Color based on iteration count
      let color: any
      if (iterations === maxIterations) {
        color = { r: 0, g: 0, b: 0, a: 1 } // Black for set members
      } else {
        // Rainbow coloring based on iteration speed
        const hue = (iterations / maxIterations) * 360
        const saturation = 1
        const lightness = iterations < maxIterations ? 0.5 : 0
        
        // Convert HSL to RGB (simplified)
        const c = (1 - Math.abs(2 * lightness - 1)) * saturation
        const x = c * (1 - Math.abs((hue / 60) % 2 - 1))
        const m = lightness - c / 2
        
        let r = 0, g = 0, b = 0
        if (hue >= 0 && hue < 60) { r = c; g = x; b = 0 }
        else if (hue >= 60 && hue < 120) { r = x; g = c; b = 0 }
        else if (hue >= 120 && hue < 180) { r = 0; g = c; b = x }
        else if (hue >= 180 && hue < 240) { r = 0; g = x; b = c }
        else if (hue >= 240 && hue < 300) { r = x; g = 0; b = c }
        else { r = c; g = 0; b = x }
        
        color = { r: r + m, g: g + m, b: b + m, a: 1 }
      }
      
      // Create small circles for each point
      const point = new Circle({
        radius: 0.04,
        color
      })
      point.move_to({ x: cx, y: cy })
      
      fractalPoints.push(point)
      scene2.add(point)
    }
  }
  
  // Animate fractal appearing in waves
  for (let i = 0; i < fractalPoints.length; i += 20) {
    const batch = fractalPoints.slice(i, i + 20)
    for (const point of batch) {
      await scene2.play(new Create(point, { duration: 0.05 }))
    }
  }
  
  // Add complexity indicator
  const complexity = new MathText(`\\text{${fractalPoints.length} points computed}`)
  complexity.move_to({ x: 0, y: -1.8 })
  complexity.setCoordinateSystem(axes)
  
  scene2.add(complexity)
  await scene2.play(new FadeIn(complexity))
  
  addLog('✅ Mandelbrot Set visualization completed!')
}

// ============ EXAMPLE 5: PARTICLE SYSTEM ANIMATION ============
async function particleSystemDemo() {
  addLog('⚡ Running Particle Physics System...')
  
  // Clear scene1
  scene1.stop()
  // Remove all objects manually since clear() is private
  
  const title = new MathText('\\text{Particle Physics System}')
  title.move_to({ x: 0, y: 2.8 })
  
  scene1.add(title)
  await scene1.play(new FadeIn(title))
  
  // Physics parameters
  const gravity = 0.005
  const bounce = 0.8
  const friction = 0.99
  const bounds = { left: -3.5, right: 3.5, top: 2.5, bottom: -2.5 }
  
  // Particle class
  class Particle {
    public circle: Circle
    public vx: number = 0
    public vy: number = 0
    public x: number
    public y: number
    public radius: number
    public color: any
    public mass: number
    
    constructor(x: number, y: number, radius: number, color: any) {
      this.x = x
      this.y = y
      this.radius = radius
      this.color = color
      this.mass = radius * radius // Mass proportional to area
      
      this.circle = new Circle({
        radius: this.radius,
        color: this.color
      })
      this.circle.move_to({ x: this.x, y: this.y })
      
      // Random initial velocity
      this.vx = (Math.random() - 0.5) * 0.1
      this.vy = (Math.random() - 0.5) * 0.1
    }
    
    update() {
      // Apply gravity
      this.vy -= gravity
      
      // Apply friction
      this.vx *= friction
      this.vy *= friction
      
      // Update position
      this.x += this.vx
      this.y += this.vy
      
      // Boundary collisions
      if (this.x - this.radius < bounds.left) {
        this.x = bounds.left + this.radius
        this.vx = -this.vx * bounce
      }
      if (this.x + this.radius > bounds.right) {
        this.x = bounds.right - this.radius
        this.vx = -this.vx * bounce
      }
      if (this.y - this.radius < bounds.bottom) {
        this.y = bounds.bottom + this.radius
        this.vy = -this.vy * bounce
      }
      if (this.y + this.radius > bounds.top) {
        this.y = bounds.top - this.radius
        this.vy = -this.vy * bounce
      }
      
      // Update visual position
      this.circle.move_to({ x: this.x, y: this.y })
    }
    
    // Check collision with another particle
    checkCollision(other: Particle) {
      const dx = this.x - other.x
      const dy = this.y - other.y
      const distance = Math.sqrt(dx * dx + dy * dy)
      const minDistance = this.radius + other.radius
      
      if (distance < minDistance) {
        // Collision detected - elastic collision
        const angle = Math.atan2(dy, dx)
        const sin = Math.sin(angle)
        const cos = Math.cos(angle)
        
        // Separate particles
        const overlap = minDistance - distance
        const separateX = cos * overlap * 0.5
        const separateY = sin * overlap * 0.5
        
        this.x += separateX
        this.y += separateY
        other.x -= separateX
        other.y -= separateY
        
        // Calculate relative velocity
        const vRelX = this.vx - other.vx
        const vRelY = this.vy - other.vy
        const relativeVelocity = vRelX * cos + vRelY * sin
        
        if (relativeVelocity > 0) return // Objects separating
        
        // Collision impulse
        const impulse = 2 * relativeVelocity / (this.mass + other.mass)
        
        this.vx -= impulse * other.mass * cos
        this.vy -= impulse * other.mass * sin
        other.vx += impulse * this.mass * cos
        other.vy += impulse * this.mass * sin
      }
    }
  }
  
  // Create particles
  const particles: Particle[] = []
  const colors = [
    { r: 1, g: 0.3, b: 0.3, a: 1 },
    { r: 0.3, g: 1, b: 0.3, a: 1 },
    { r: 0.3, g: 0.3, b: 1, a: 1 },
    { r: 1, g: 1, b: 0.3, a: 1 },
    { r: 1, g: 0.3, b: 1, a: 1 },
    { r: 0.3, g: 1, b: 1, a: 1 }
  ]
  
  for (let i = 0; i < 12; i++) {
    const x = (Math.random() - 0.5) * 6
    const y = Math.random() * 3 + 1
    const radius = 0.1 + Math.random() * 0.15
    const color = colors[i % colors.length]
    
    const particle = new Particle(x, y, radius, color)
    particles.push(particle)
    scene1.add(particle.circle)
  }
  
  // Animate particles appearing
  for (const particle of particles) {
    await scene1.play(new Create(particle.circle, { duration: 0.1 }))
  }
  
  // Add boundary walls
  const walls = [
    new Line({ x: bounds.left, y: bounds.bottom }, { x: bounds.right, y: bounds.bottom }, {
      color: { r: 0.5, g: 0.5, b: 0.5, a: 1 }, strokeWidth: 3
    }),
    new Line({ x: bounds.left, y: bounds.bottom }, { x: bounds.left, y: bounds.top }, {
      color: { r: 0.5, g: 0.5, b: 0.5, a: 1 }, strokeWidth: 3
    }),
    new Line({ x: bounds.right, y: bounds.bottom }, { x: bounds.right, y: bounds.top }, {
      color: { r: 0.5, g: 0.5, b: 0.5, a: 1 }, strokeWidth: 3
    })
  ]
  
  walls.forEach(wall => scene1.add(wall))
  for (const wall of walls) {
    await scene1.play(new Create(wall, { duration: 0.2 }))
  }
  
  // Physics simulation updater
  let frameCount = 0
  
  scene1.addUpdater(() => {
    frameCount++
    
    // Update all particles
    particles.forEach(particle => {
      particle.update()
    })
    
    // Check particle-particle collisions
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        particles[i].checkCollision(particles[j])
      }
    }
    
    // Occasionally add energy (simulate external forces)
    if (frameCount % 300 === 0) {
      particles.forEach(particle => {
        particle.vx += (Math.random() - 0.5) * 0.02
        particle.vy += (Math.random() - 0.5) * 0.02
      })
    }
  })
  
  // Add status display
  const status = new MathText('\\text{Physics: Gravity, Collisions, Bouncing}')
  status.move_to({ x: 0, y: -2.2 })
  
  scene1.add(status)
  await scene1.play(new FadeIn(status))
  
  // Let simulation run
  await new Promise(resolve => setTimeout(resolve, 8000))
  
  addLog('✅ Particle system simulation completed!')
}

// ============ EXAMPLE 6: RIEMANN HYPOTHESIS VISUALIZATION ============
async function riemannHypothesisDemo() {
  addLog('🔢 Visualizing Riemann Hypothesis and Zeta Function...')
  
  // Clear scene1
  scene1.stop()
  // Remove all objects manually since clear() is private
  
  // Create coordinate system for the critical strip Re(s) = 1/2
  const axes = new Axes({
    xMin: -1, xMax: 2,
    yMin: -8, yMax: 8,
    showGrid: true,
    width: 400,      // 300 pixels wide
    height: 200,     // 200 pixels tall
    maintainAspectRatio: false
  })
  
  // Position the coordinate system in the center-left of the canvas
  axes.move_to({ x: -1, y: 0 })
  
  scene1.add(axes)
  await scene1.play(new Create(axes, { duration: 1 }))
  
  // Create a single text object that we'll reuse for all explanations
  let currentExplanation = new MathText('\\text{Welcome to the Riemann Hypothesis!}')
  currentExplanation.move_to({ x: 0.5, y: 7 })
  currentExplanation.setFontSize(12)
  currentExplanation.setCoordinateSystem(axes)
  
  scene1.add(currentExplanation)
  await scene1.play(new FadeIn(currentExplanation, { duration: 2 }))
  await new Promise(resolve => setTimeout(resolve, 2000))
  
  // Step 1: Explain the complex plane
  currentExplanation.setText('\\text{This is the complex plane where } s = \\sigma + it')
  await new Promise(resolve => setTimeout(resolve, 2000))
  
  const realAxis = new MathText('\\text{Real (}\\sigma\\text{)}')
  realAxis.move_to({ x: 1.7, y: -0.5 })
  realAxis.setFontSize(10)
  realAxis.setCoordinateSystem(axes)
  
  const imagAxis = new MathText('\\text{Imaginary (}it\\text{)}')
  imagAxis.move_to({ x: -0.8, y: 5 })
  imagAxis.setFontSize(10)
  imagAxis.setCoordinateSystem(axes)
  
  scene1.add(realAxis)
  scene1.add(imagAxis)
  
  await scene1.play(new FadeIn(realAxis, { duration: 1 }))
  await scene1.play(new FadeIn(imagAxis, { duration: 1 }))
  await new Promise(resolve => setTimeout(resolve, 2000))
  
  // Step 2: Title and main hypothesis
  const title = new MathText('\\text{Riemann Hypothesis: } \\zeta(s) = 0 \\text{ at } \\text{Re}(s) = \\frac{1}{2}')
  title.move_to({ x: 0.5, y: 6 })
  title.setFontSize(10)
  title.setCoordinateSystem(axes)
  
  scene1.add(title)
  await scene1.play(new FadeIn(title, { duration: 2 }))
  await new Promise(resolve => setTimeout(resolve, 1500))
  
  // Clear temporary labels but keep title
  await scene1.play(new FadeOut(realAxis))
  await scene1.play(new FadeOut(imagAxis))
  scene1.remove(realAxis)
  scene1.remove(imagAxis)
  
  // Step 3: Introduce the critical strip
  currentExplanation.setText('\\text{Let\'s see the "critical strip" where zeros live}')
  await new Promise(resolve => setTimeout(resolve, 2000))
  
  // Show the critical strip boundaries
  const leftBoundary = new Line(
    { x: 0, y: -8 },
    { x: 0, y: 8 },
    {
      color: { r: 0.5, g: 0.5, b: 1, a: 0.6 },
      strokeWidth: 2
    }
  )
  leftBoundary.setCoordinateSystem(axes)
  
  const rightBoundary = new Line(
    { x: 1, y: -8 },
    { x: 1, y: 8 },
    {
      color: { r: 0.5, g: 0.5, b: 1, a: 0.6 },
      strokeWidth: 2
    }
  )
  rightBoundary.setCoordinateSystem(axes)
  
  scene1.add(leftBoundary)
  scene1.add(rightBoundary)
  
  await scene1.play(new Create(leftBoundary, { duration: 0.8 }))
  await scene1.play(new Create(rightBoundary, { duration: 0.8 }))
  
  // Add strip label
  const stripLabel = new MathText('\\text{Critical Strip: } 0 < \\text{Re}(s) < 1')
  stripLabel.move_to({ x: 0.5, y: -6 })
  stripLabel.setFontSize(10)
  stripLabel.setCoordinateSystem(axes)
  
  scene1.add(stripLabel)
  await scene1.play(new FadeIn(stripLabel))
  await new Promise(resolve => setTimeout(resolve, 2000))
  
  // Step 4: Introduce the critical line
  currentExplanation.setText('\\text{Hypothesis: ALL zeros lie on this red line}')
  await new Promise(resolve => setTimeout(resolve, 2000))
  
  // Critical line at Re(s) = 1/2
  const criticalLine = new Line(
    { x: 0.5, y: -8 },
    { x: 0.5, y: 8 },
    {
      color: { r: 1, g: 0, b: 0, a: 0.8 },
      strokeWidth: 3
    }
  )
  criticalLine.setCoordinateSystem(axes)
  
  // Label for critical line
  const criticalLineLabel = new MathText('\\text{Critical Line: } \\text{Re}(s) = \\frac{1}{2}')
  criticalLineLabel.move_to({ x: 1.2, y: 5 })
  criticalLineLabel.setFontSize(10)
  criticalLineLabel.setCoordinateSystem(axes)
  
  scene1.add(criticalLine)
  scene1.add(criticalLineLabel)
  
  await scene1.play(new Create(criticalLine, { duration: 1 }))
  await scene1.play(new FadeIn(criticalLineLabel))
  await new Promise(resolve => setTimeout(resolve, 2000))
  
  // Step 5: Introduce the zeros
  currentExplanation.setText('\\text{Green dots show actual zeros where } \\zeta(s) = 0')
  await new Promise(resolve => setTimeout(resolve, 2000))
  
  // Known non-trivial zeros scaled down to fit coordinate system
  const knownZeros = [
    1.4, 2.1, 2.5, 3.0, 3.3, 3.8, 4.1, 4.3  // Scaled down by factor of ~10
  ]
  
  // Plot the known zeros
  const zeros: Circle[] = []
  
  for (let i = 0; i < Math.min(knownZeros.length, 6); i++) { // Show fewer to avoid crowding
    const t = knownZeros[i]
    
    // Zero at s = 1/2 + it
    const zero = new Circle({
      radius: 0.1,  // Smaller radius for smaller coordinate system
      color: { r: 0, g: 1, b: 0, a: 1 }
    })
    zero.move_to({ x: 0.5, y: t })
    zero.setCoordinateSystem(axes)
    
    // Corresponding zero at s = 1/2 - it (complex conjugate)
    const conjugateZero = new Circle({
      radius: 0.1,
      color: { r: 0, g: 1, b: 0, a: 1 }
    })
    conjugateZero.move_to({ x: 0.5, y: -t })
    conjugateZero.setCoordinateSystem(axes)
    
    zeros.push(zero, conjugateZero)
    scene1.add(zero)
    scene1.add(conjugateZero)
  }
  
  // Animate zeros appearing
  for (const zero of zeros) {
    await scene1.play(new Create(zero, { duration: 0.3 }))
  }
  
  // Add Euler product formula
  const eulerProduct = new MathText('\\zeta(s) = \\prod_{p} \\frac{1}{1-p^{-s}}')
  eulerProduct.move_to({ x: 0, y: -5 })
  eulerProduct.setFontSize(10)
  eulerProduct.setCoordinateSystem(axes)
  
  scene1.add(eulerProduct)
  await scene1.play(new FadeIn(eulerProduct, { duration: 2 }))
  await new Promise(resolve => setTimeout(resolve, 1500))
  
  // Count of zeros
  const zeroCount = new MathText(`\\text{Zeros shown: } ${zeros.length}`)
  zeroCount.move_to({ x: 1.5, y: 4 })
  zeroCount.setFontSize(10)
  zeroCount.setCoordinateSystem(axes)
  
  scene1.add(zeroCount)
  await scene1.play(new FadeIn(zeroCount))
  
  // Step 6: Highlight the zeros pattern
  currentExplanation.setText('\\text{Notice: ALL these zeros lie on the critical line!}')
  await new Promise(resolve => setTimeout(resolve, 2000))
  
  // Flash the zeros to highlight them
  for (const zero of zeros) {
    await scene1.play(new Flash(zero))
    await new Promise(resolve => setTimeout(resolve, 150))
  }
  
  await new Promise(resolve => setTimeout(resolve, 1000))
  
  // Step 7: The big question
  currentExplanation.setText('\\text{Question: Do ALL infinite zeros follow this pattern?}')
  await new Promise(resolve => setTimeout(resolve, 2000))
  
  // Add hypothesis statement
  const hypothesis = new MathText('\\text{If true: $1M prize awaits!}')
  hypothesis.move_to({ x: 0, y: -7 })
  hypothesis.setFontSize(10)
  hypothesis.setColor({ r: 1, g: 0.8, b: 0, a: 1 })
  hypothesis.setCoordinateSystem(axes)
  
  scene1.add(hypothesis)
  await scene1.play(new FadeIn(hypothesis, { duration: 2 }))
  await scene1.play(new Flash(hypothesis))
  await new Promise(resolve => setTimeout(resolve, 2000))
  
  addLog('✅ Riemann Hypothesis visualization completed!')
}

// ============ EVENT HANDLERS FOR ALL 6 EXAMPLES ============

// Event listeners for example buttons
document.getElementById('example1')?.addEventListener('click', gradientDescentDemo)
document.getElementById('example2')?.addEventListener('click', torusDemo)
document.getElementById('example3')?.addEventListener('click', fourierSeriesDemo)
document.getElementById('example4')?.addEventListener('click', mandelbrotDemo)
document.getElementById('example5')?.addEventListener('click', particleSystemDemo)
document.getElementById('example6')?.addEventListener('click', riemannHypothesisDemo)

// Utility functions
function clearAll() {
  scene1.stop()
  scene2.stop()
  
  // Clear all objects from both scenes
  // Since clear() method is private, we need to manually remove objects
  // The Scene class should have a way to remove all objects, but for now we'll stop and recreate
  scene1 = new Scene(canvas1)
  scene2 = new Scene(canvas2)
  
  addLog('All scenes cleared and reset')
}

// Additional event listeners
document.getElementById('clear-all')?.addEventListener('click', clearAll)

// Auto-start demo disabled - all demos run on button click only

// Final setup logging
addLog('🎯 Advanced Mathematical Visualization Playground Ready!')
addLog('📊 Available Examples:')
addLog('  1. Gradient Descent Optimization')
addLog('  2. 3D Torus with Rotation')
addLog('  3. Fourier Series Approximation') 
addLog('  4. Mandelbrot Fractal Generation')
addLog('  5. Particle Physics System')
addLog('  6. Riemann Hypothesis & Zeta Function')
addLog('🎮 Click any example button to begin!')

// ============ BEAUTIFUL MATH VISUALIZATIONS ============

// 1. LORENZ ATTRACTOR - CHAOS THEORY
async function lorenzAttractor() {
  addLog('🌪️ Generating Lorenz Attractor (Chaos Theory)...')
  
  scene1.stop()
  
  // Parameters for the Lorenz system
  const sigma = 10
  const rho = 28
  const beta = 8/3
  const dt = 0.01
  
  // Create coordinate system (invisible - just for scaling)
  const axes = new Axes({
    xMin: -25, xMax: 25,
    yMin: -30, yMax: 30,
    showGrid: false,
    showTickMarks: false,
    showLabels: false,
    axisColor: { r: 0, g: 0, b: 0, a: 0 }, // Invisible axes
    width: 600,
    height: 400,
    maintainAspectRatio: false
  })
  axes.move_to({ x: 0, y: 0 })
  
  scene1.add(axes)
  await scene1.play(new Create(axes, { duration: 0.5 }))
  
  // Initial conditions
  let x = 1, y = 1, z = 1
  const points: Point2D[] = []
  
  // Generate trajectory
  for (let i = 0; i < 5000; i++) {
    // Lorenz equations
    const dx = sigma * (y - x)
    const dy = x * (rho - z) - y
    const dz = x * y - beta * z
    
    x += dx * dt
    y += dy * dt
    z += dz * dt
    
    // Project 3D to 2D (XY plane with some perspective)
    points.push({ x: x, y: y })
  }
  
  // Create colored trajectory with gradient
  const colors = ['#ff0080', '#8000ff', '#0080ff', '#00ff80', '#ff8000']
  const segmentSize = Math.floor(points.length / colors.length)
  
  for (let i = 0; i < colors.length; i++) {
    const segmentPoints = points.slice(i * segmentSize, (i + 1) * segmentSize)
    if (segmentPoints.length > 1) {
      const trajectory = new PolygonFromPoints(segmentPoints, {
        closed: false,
        smooth: true,
        color: colors[i],
        strokeWidth: 2
      })
      trajectory.setCoordinateSystem(axes)
      
      scene1.add(trajectory)
      await scene1.play(new Create(trajectory, { duration: 1 }))
    }
  }
  
  // Add title
  const title = new MathText('\\text{Lorenz Attractor: } dx/dt = \\sigma(y-x)')
  title.move_to({ x: 0, y: 25 })
  title.setFontSize(16)
  title.setCoordinateSystem(axes)
  
  scene1.add(title)
  await scene1.play(new FadeIn(title, { duration: 1 }))
  
  addLog('✅ Lorenz Attractor visualization completed!')
}

// HSL to RGB conversion helper
function hslToRgb(h: number, s: number, l: number): { r: number, g: number, b: number, a: number } {
  h = h / 360
  const c = (1 - Math.abs(2 * l - 1)) * s
  const x = c * (1 - Math.abs((h * 6) % 2 - 1))
  const m = l - c / 2
  
  let r = 0, g = 0, b = 0
  
  if (0 <= h && h < 1/6) {
    r = c; g = x; b = 0
  } else if (1/6 <= h && h < 2/6) {
    r = x; g = c; b = 0
  } else if (2/6 <= h && h < 3/6) {
    r = 0; g = c; b = x
  } else if (3/6 <= h && h < 4/6) {
    r = 0; g = x; b = c
  } else if (4/6 <= h && h < 5/6) {
    r = x; g = 0; b = c
  } else if (5/6 <= h && h < 1) {
    r = c; g = 0; b = x
  }
  
  return {
    r: r + m,
    g: g + m,
    b: b + m,
    a: 1
  }
}

// 2. JULIA SET FRACTAL
async function juliaSetFractal() {
  addLog('🌌 Generating Julia Set Fractal...')
  
  scene1.stop()
  
  // Julia set parameters
  const c = { x: -0.7, y: 0.27015 } // Beautiful Julia set constant
  const maxIterations = 100
  const resolution = 200
  
  // Create coordinate system (invisible - just for scaling)
  const axes = new Axes({
    xMin: -2, xMax: 2,
    yMin: -2, yMax: 2,
    showGrid: false,
    showTickMarks: false,
    showLabels: false,
    axisColor: { r: 0, g: 0, b: 0, a: 0 }, // Invisible axes
    width: 600,
    height: 600,
    maintainAspectRatio: true
  })
  axes.move_to({ x: 0, y: 0 })
  
  scene1.add(axes)
  await scene1.play(new Create(axes, { duration: 0.5 }))
  
  // Generate Julia set points
  const points: any[] = []
  
  for (let i = 0; i < resolution; i++) {
    for (let j = 0; j < resolution; j++) {
      const x = -2 + (i / resolution) * 4
      const y = -2 + (j / resolution) * 4
      
      let zx = x, zy = y
      let iteration = 0
      
      // Julia set iteration
      while (zx * zx + zy * zy < 4 && iteration < maxIterations) {
        const xtemp = zx * zx - zy * zy + c.x
        zy = 2 * zx * zy + c.y
        zx = xtemp
        iteration++
      }
      
      if (iteration < maxIterations) {
        // Color based on iteration count - convert HSL to RGB
        const hue = (iteration / maxIterations) * 360
        const rgb = hslToRgb(hue, 1, 0.5)
        
        points.push({
          position: { x, y },
          iteration,
          color: rgb
        })
      }
    }
  }
  
  // Create circles for fractal points
  addLog(`🎨 Rendering ${points.length} colorful fractal points...`)
  
  points.forEach((point, index) => {
    const dot = new Circle({ 
      radius: 0.015, 
      color: point.color,
      fillOpacity: 0.8
    })
    dot.move_to(point.position)
    dot.setCoordinateSystem(axes)
    scene1.add(dot)
    
    // Add points in batches to show progress
    if (index % 1000 === 0) {
      addLog(`  📍 Added ${index + 1} points...`)
    }
  })
  
  // Add title
  const title = new MathText('\\text{Julia Set: } z_{n+1} = z_n^2 + c')
  title.move_to({ x: 0, y: 1.7 })
  title.setFontSize(14)
  title.setCoordinateSystem(axes)
  
  scene1.add(title)
  await scene1.play(new FadeIn(title, { duration: 1 }))
  
  addLog('✅ Julia Set fractal completed!')
}

// 3. FOURIER EPICYCLES (DRAWING WITH CIRCLES)
async function fourierEpicycles() {
  addLog('🎡 Creating Fourier Epicycles...')
  
  scene1.stop()
  
  // Create coordinate system
  const axes = new Axes({
    xMin: -3, xMax: 3,
    yMin: -3, yMax: 3,
    showGrid: true,
    width: 600,
    height: 600,
    maintainAspectRatio: true
  })
  axes.move_to({ x: 0, y: 0 })
  
  scene1.add(axes)
  await scene1.play(new Create(axes, { duration: 0.5 }))
  
  // Fourier coefficients for a simple shape (square wave approximation)
  const coefficients = [
    { a: 0, b: 1.27, freq: 1 },
    { a: 0, b: 0.42, freq: 3 },
    { a: 0, b: 0.25, freq: 5 },
    { a: 0, b: 0.18, freq: 7 },
    { a: 0, b: 0.14, freq: 9 }
  ]
  
  const circles: Circle[] = []
  const lines: Line[] = []
  let time = 0
  const dt = 0.05
  const path: Point2D[] = []
  
  // Create circles for each frequency component
  coefficients.forEach((coeff, i) => {
    const radius = Math.sqrt(coeff.a * coeff.a + coeff.b * coeff.b)
    const circle = new Circle({ 
      radius, 
      color: `hsl(${i * 60}, 70%, 60%)`,
      fillOpacity: 0.1,
      strokeWidth: 2
    })
    circle.setCoordinateSystem(axes)
    circles.push(circle)
    scene1.add(circle)
    
    if (i > 0) {
      const line = new Line({ x: 0, y: 0 }, { x: 0, y: 0 }, {
        color: `hsl(${i * 60}, 70%, 60%)`,
        strokeWidth: 2
      })
      line.setCoordinateSystem(axes)
      lines.push(line)
      scene1.add(line)
    }
  })
  
  // Animation loop
  for (let frame = 0; frame < 200; frame++) {
    let x = 0, y = 0
    
    // Calculate position of each epicycle
    coefficients.forEach((coeff, i) => {
      const angle = coeff.freq * time
      const radius = Math.sqrt(coeff.a * coeff.a + coeff.b * coeff.b)
      
      const newX = x + radius * Math.cos(angle)
      const newY = y + radius * Math.sin(angle)
      
      // Update circle position
      circles[i].move_to({ x, y })
      
      // Update connecting line
      if (i > 0) {
        lines[i - 1].setPoints({ x, y }, { x: newX, y: newY })
      }
      
      x = newX
      y = newY
    })
    
    // Add current point to path
    path.push({ x, y })
    
    // Draw the traced path
    if (path.length > 1) {
      const pathLine = new PolygonFromPoints(path.slice(-2), {
        closed: false,
        color: '#ffffff',
        strokeWidth: 3
      })
      pathLine.setCoordinateSystem(axes)
      scene1.add(pathLine)
    }
    
    time += dt
    await new Promise(resolve => setTimeout(resolve, 50))
  }
  
  // Add title
  const title = new MathText('\\text{Fourier Epicycles}')
  title.move_to({ x: 0, y: 2.5 })
  title.setFontSize(16)
  title.setCoordinateSystem(axes)
  
  scene1.add(title)
  await scene1.play(new FadeIn(title, { duration: 1 }))
  
  addLog('✅ Fourier Epicycles completed!')
}

// Add buttons for the new visualizations
document.getElementById('lorenz')?.addEventListener('click', lorenzAttractor)
document.getElementById('julia')?.addEventListener('click', juliaSetFractal) 
document.getElementById('epicycles')?.addEventListener('click', fourierEpicycles)