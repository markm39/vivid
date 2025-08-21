import type { VividObject, Point2D, Color, Transform2D, Scale2D } from '../types.js'
import { generateId } from '../utils.js'
import { CoordinateSystemUtils } from '../CoordinateSystem.js'

export interface LineOptions {
  start?: Point2D
  end?: Point2D
  color?: Color | string
  strokeWidth?: number
  lineCap?: 'butt' | 'round' | 'square'
  lineDash?: number[]
}

export class Line implements VividObject {
  id: string
  transform: Transform2D
  color: Color
  visible: boolean = true
  coordinateSystem?: VividObject

  private start: Point2D
  private end: Point2D
  private strokeWidth: number
  private lineCap: CanvasLineCap
  private lineDash: number[]

  constructor(start: Point2D = { x: -1, y: 0 }, end: Point2D = { x: 1, y: 0 }, options: LineOptions = {}) {
    this.id = generateId()
    this.start = start
    this.end = end
    this.color = this.parseColor(options.color ?? '#ffffff')
    this.strokeWidth = options.strokeWidth ?? 2
    this.lineCap = options.lineCap ?? 'round'
    this.lineDash = options.lineDash ?? []

    this.transform = {
      translate: { x: 0, y: 0 },
      scale: { x: 1, y: 1 },
      rotate: 0
    }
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

  update(deltaTime: number): void {
    // Override for custom update logic
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.save()
    
    // Apply world transform (includes coordinate system)
    const worldTransform = this.getWorldTransform()
    const scale = CoordinateSystemUtils.getEffectiveScale2D(this)
    CoordinateSystemUtils.applyTransformToContextWithScale2D(ctx, worldTransform, scale)

    // Set line properties
    ctx.strokeStyle = `rgba(${Math.round(this.color.r * 255)}, ${Math.round(this.color.g * 255)}, ${Math.round(this.color.b * 255)}, ${this.color.a})`
    ctx.lineWidth = this.strokeWidth
    ctx.lineCap = this.lineCap
    
    // Set line dash if specified
    if (this.lineDash.length > 0) {
      ctx.setLineDash(this.lineDash)
    }

    // Draw line
    ctx.beginPath()
    ctx.moveTo(this.start.x * scale.x, this.start.y * scale.y)
    ctx.lineTo(this.end.x * scale.x, this.end.y * scale.y)
    ctx.stroke()

    // Reset line dash
    if (this.lineDash.length > 0) {
      ctx.setLineDash([])
    }

    ctx.restore()
  }

  getBounds(): { min: Point2D; max: Point2D } {
    const minX = Math.min(this.start.x, this.end.x) * this.transform.scale.x + this.transform.translate.x
    const maxX = Math.max(this.start.x, this.end.x) * this.transform.scale.x + this.transform.translate.x
    const minY = Math.min(this.start.y, this.end.y) * this.transform.scale.y + this.transform.translate.y
    const maxY = Math.max(this.start.y, this.end.y) * this.transform.scale.y + this.transform.translate.y
    
    return {
      min: { x: minX, y: minY },
      max: { x: maxX, y: maxY }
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

  // Line-specific methods
  setStart(point: Point2D): this {
    this.start = { ...point }
    return this
  }

  setEnd(point: Point2D): this {
    this.end = { ...point }
    return this
  }

  setPoints(start: Point2D, end: Point2D): this {
    this.start = { ...start }
    this.end = { ...end }
    return this
  }

  getStart(): Point2D {
    return { ...this.start }
  }

  getEnd(): Point2D {
    return { ...this.end }
  }

  getLength(): number {
    const dx = this.end.x - this.start.x
    const dy = this.end.y - this.start.y
    return Math.sqrt(dx * dx + dy * dy)
  }

  // Animation property getters
  get animate(): {
    move_to: (point: Point2D, options?: any) => Line
    scale: (factor: number, options?: any) => Line
    rotate: (angle: number, options?: any) => Line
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