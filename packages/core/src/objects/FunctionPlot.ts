import type { VividObject, Point2D, Color, Transform2D, Scale2D } from '../types.js'
import { generateId } from '../utils.js'
import { CoordinateSystemUtils } from '../CoordinateSystem.js'

export type FunctionType = (x: number) => number
export type ParametricFunction = (t: number) => { x: number; y: number }

export interface FunctionPlotOptions {
  func?: FunctionType
  parametric?: ParametricFunction
  tMin?: number
  tMax?: number
  xMin?: number
  xMax?: number
  samples?: number
  color?: Color | string
  strokeWidth?: number
  lineDash?: number[]
  smooth?: boolean
}

export class FunctionPlot implements VividObject {
  id: string
  transform: Transform2D
  color: Color
  visible: boolean = true
  coordinateSystem?: VividObject

  private func?: FunctionType
  private parametric?: ParametricFunction
  private tMin: number = 0
  private tMax: number = 2 * Math.PI
  private xMin: number = -5
  private xMax: number = 5
  private samples: number
  private strokeWidth: number
  private lineDash: number[]
  private smooth: boolean
  private points: Point2D[] = []

  constructor(funcOrParametric: FunctionType | ParametricFunction, options: FunctionPlotOptions = {}) {
    this.id = generateId()
    
    // Determine if it's a regular function or parametric
    if ('parametric' in options && options.parametric) {
      this.parametric = funcOrParametric as ParametricFunction
      this.tMin = options.tMin ?? 0
      this.tMax = options.tMax ?? 2 * Math.PI
    } else {
      this.func = funcOrParametric as FunctionType
      this.xMin = options.xMin ?? -5
      this.xMax = options.xMax ?? 5
    }
    
    this.samples = options.samples ?? 200
    this.color = this.parseColor(options.color ?? '#3b82f6')
    this.strokeWidth = options.strokeWidth ?? 2
    this.lineDash = options.lineDash ?? []
    this.smooth = options.smooth ?? true

    this.transform = {
      translate: { x: 0, y: 0 },
      scale: { x: 1, y: 1 },
      rotate: 0
    }

    // Generate points
    this.generatePoints()
  }

  private parseColor(color: Color | string): Color {
    if (typeof color === 'string') {
      const hex = color.replace('#', '')
      return {
        r: parseInt(hex.substr(0, 2), 16) / 255,
        g: parseInt(hex.substr(2, 2), 16) / 255,
        b: parseInt(hex.substr(4, 2), 16) / 255,
        a: 1
      }
    }
    return color
  }

  private generatePoints(): void {
    this.points = []
    
    if (this.parametric) {
      // Parametric function: x = x(t), y = y(t)
      const step = (this.tMax - this.tMin) / this.samples
      for (let i = 0; i <= this.samples; i++) {
        const t = this.tMin + i * step
        try {
          const point = this.parametric(t)
          if (isFinite(point.x) && isFinite(point.y)) {
            this.points.push(point)
          }
        } catch (e) {
          // Skip invalid points
        }
      }
    } else if (this.func) {
      // Regular function: y = f(x)
      const step = (this.xMax - this.xMin) / this.samples
      for (let i = 0; i <= this.samples; i++) {
        const x = this.xMin + i * step
        try {
          const y = this.func(x)
          if (isFinite(y)) {
            this.points.push({ x, y })
          }
        } catch (e) {
          // Skip invalid points
        }
      }
    }
  }

  update(deltaTime: number): void {
    // Could add animation capabilities here (e.g., animated parameter changes)
  }

  render(ctx: CanvasRenderingContext2D): void {
    if (this.points.length < 2) return

    ctx.save()
    
    // Apply world transform (includes coordinate system)
    const worldTransform = this.getWorldTransform()
    const scale = CoordinateSystemUtils.getEffectiveScale2D(this)
    CoordinateSystemUtils.applyTransformToContextWithScale2D(ctx, worldTransform, scale)

    // Set line properties
    ctx.strokeStyle = `rgba(${Math.round(this.color.r * 255)}, ${Math.round(this.color.g * 255)}, ${Math.round(this.color.b * 255)}, ${this.color.a})`
    ctx.lineWidth = this.strokeWidth
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    
    if (this.lineDash.length > 0) {
      ctx.setLineDash(this.lineDash)
    }

    // Draw the function
    ctx.beginPath()
    
    let firstPoint = true
    for (const point of this.points) {
      const x = point.x * scale.x
      const y = point.y * scale.y
      
      if (firstPoint) {
        ctx.moveTo(x, y)
        firstPoint = false
      } else {
        if (this.smooth) {
          ctx.lineTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
      }
    }
    
    ctx.stroke()
    
    // Reset line dash
    if (this.lineDash.length > 0) {
      ctx.setLineDash([])
    }

    ctx.restore()
  }

  getBounds(): { min: Point2D; max: Point2D } {
    if (this.points.length === 0) {
      return { min: { x: 0, y: 0 }, max: { x: 0, y: 0 } }
    }

    let minX = Infinity, minY = Infinity
    let maxX = -Infinity, maxY = -Infinity

    for (const point of this.points) {
      minX = Math.min(minX, point.x)
      maxX = Math.max(maxX, point.x)
      minY = Math.min(minY, point.y)
      maxY = Math.max(maxY, point.y)
    }

    return {
      min: { 
        x: minX * this.transform.scale.x + this.transform.translate.x,
        y: minY * this.transform.scale.y + this.transform.translate.y
      },
      max: { 
        x: maxX * this.transform.scale.x + this.transform.translate.x,
        y: maxY * this.transform.scale.y + this.transform.translate.y
      }
    }
  }

  // Manim-like positioning methods
  move_to(point: Point2D): this {
    this.transform.translate = { ...point }
    return this
  }

  shift(delta: Point2D): this {
    this.transform.translate.x += delta.x
    this.transform.translate.y += delta.y
    return this
  }

  scale(factor: number): this {
    this.transform.scale.x *= factor
    this.transform.scale.y *= factor
    return this
  }

  rotate(angle: number): this {
    this.transform.rotate += angle
    return this
  }

  // Function-specific methods
  updateFunction(func: FunctionType, xMin?: number, xMax?: number): this {
    this.func = func
    this.parametric = undefined
    if (xMin !== undefined) this.xMin = xMin
    if (xMax !== undefined) this.xMax = xMax
    this.generatePoints()
    return this
  }

  updateParametric(parametric: ParametricFunction, tMin?: number, tMax?: number): this {
    this.parametric = parametric
    this.func = undefined
    if (tMin !== undefined) this.tMin = tMin
    if (tMax !== undefined) this.tMax = tMax
    this.generatePoints()
    return this
  }

  setSamples(samples: number): this {
    this.samples = samples
    this.generatePoints()
    return this
  }

  setColor(color: Color | string): this {
    this.color = this.parseColor(color)
    return this
  }

  // Animation property getters
  get animate(): {
    move_to: (point: Point2D, options?: any) => FunctionPlot
    scale: (factor: number, options?: any) => FunctionPlot
    rotate: (angle: number, options?: any) => FunctionPlot
  } {
    return {
      move_to: (point: Point2D, options?: any) => {
        return this.move_to(point)
      },
      scale: (factor: number, options?: any) => {
        return this.scale(factor)
      },
      rotate: (angle: number, options?: any) => {
        return this.rotate(angle)
      }
    }
  }
  
  // Coordinate system methods
  setCoordinateSystem(axes: VividObject): this {
    this.coordinateSystem = axes
    return this
  }
  
  getWorldTransform(): Transform2D {
    return CoordinateSystemUtils.getWorldTransform(this)
  }
}

// Helper functions for common mathematical functions
export const MathFunctions = {
  // Basic functions
  linear: (m: number, b: number = 0) => (x: number) => m * x + b,
  quadratic: (a: number, b: number = 0, c: number = 0) => (x: number) => a * x * x + b * x + c,
  cubic: (a: number, b: number = 0, c: number = 0, d: number = 0) => (x: number) => a * x * x * x + b * x * x + c * x + d,
  
  // Trigonometric functions
  sin: (amplitude: number = 1, frequency: number = 1, phase: number = 0) => (x: number) => amplitude * Math.sin(frequency * x + phase),
  cos: (amplitude: number = 1, frequency: number = 1, phase: number = 0) => (x: number) => amplitude * Math.cos(frequency * x + phase),
  tan: (x: number) => Math.tan(x),
  
  // Exponential and logarithmic
  exp: (base: number = Math.E) => (x: number) => Math.pow(base, x),
  log: (base: number = Math.E) => (x: number) => Math.log(x) / Math.log(base),
  ln: (x: number) => Math.log(x),
  
  // Power functions
  power: (n: number) => (x: number) => Math.pow(x, n),
  sqrt: (x: number) => Math.sqrt(x),
  
  // Other useful functions
  abs: (x: number) => Math.abs(x),
  floor: (x: number) => Math.floor(x),
  ceil: (x: number) => Math.ceil(x),
  
  // Parametric curves
  circle: (radius: number = 1, centerX: number = 0, centerY: number = 0) => (t: number) => ({
    x: centerX + radius * Math.cos(t),
    y: centerY + radius * Math.sin(t)
  }),
  
  ellipse: (a: number = 2, b: number = 1, centerX: number = 0, centerY: number = 0) => (t: number) => ({
    x: centerX + a * Math.cos(t),
    y: centerY + b * Math.sin(t)
  }),
  
  spiral: (a: number = 1, b: number = 0.1) => (t: number) => ({
    x: a * t * Math.cos(t),
    y: a * t * Math.sin(t)
  }),
  
  lissajous: (A: number = 1, B: number = 1, a: number = 1, b: number = 1, delta: number = 0) => (t: number) => ({
    x: A * Math.sin(a * t + delta),
    y: B * Math.sin(b * t)
  })
}