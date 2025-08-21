import type { VividObject, Point2D, Color, Transform2D, Scale2D } from '../types.js'
import { generateId } from '../utils.js'
import { CoordinateSystemUtils } from '../CoordinateSystem.js'

export interface CircleOptions {
  radius?: number
  color?: Color | string
  fillOpacity?: number
  strokeWidth?: number
  strokeColor?: Color | string
}

export class Circle implements VividObject {
  id: string
  transform: Transform2D
  color: Color
  visible: boolean = true
  coordinateSystem?: VividObject

  radius: number
  private fillOpacity: number
  private strokeWidth: number
  private strokeColor: Color

  constructor(options: CircleOptions = {}) {
    this.id = generateId()
    this.radius = options.radius ?? 1
    this.color = this.parseColor(options.color ?? '#ff0000')  // Bright red for visibility
    this.fillOpacity = options.fillOpacity ?? 0.8
    this.strokeWidth = options.strokeWidth ?? 3
    this.strokeColor = this.parseColor(options.strokeColor ?? '#000000')  // Black stroke

    this.transform = {
      translate: { x: 0, y: 0 },
      scale: { x: 1, y: 1 },
      rotate: 0
    }
  }

  private parseColor(color: Color | string): Color {
    if (typeof color === 'string') {
      // Simple hex color parsing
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

    // Draw circle (use average scale for radius to maintain circular shape)
    ctx.beginPath()
    const avgScale = (scale.x + scale.y) / 2
    const radius = this.radius * avgScale
    ctx.arc(0, 0, radius, 0, Math.PI * 2)

    // Fill
    if (this.fillOpacity > 0) {
      ctx.fillStyle = `rgba(${Math.round(this.color.r * 255)}, ${Math.round(this.color.g * 255)}, ${Math.round(this.color.b * 255)}, ${this.fillOpacity})`
      ctx.fill()
    }

    // Stroke
    if (this.strokeWidth > 0) {
      ctx.strokeStyle = `rgba(${Math.round(this.strokeColor.r * 255)}, ${Math.round(this.strokeColor.g * 255)}, ${Math.round(this.strokeColor.b * 255)}, 1)`
      ctx.lineWidth = this.strokeWidth
      ctx.stroke()
    }

    ctx.restore()
  }

  getBounds(): { min: Point2D; max: Point2D } {
    const r = this.radius * Math.max(this.transform.scale.x, this.transform.scale.y)
    return {
      min: { 
        x: this.transform.translate.x - r, 
        y: this.transform.translate.y - r 
      },
      max: { 
        x: this.transform.translate.x + r, 
        y: this.transform.translate.y + r 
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

  // Animation property getters
  get animate(): {
    move_to: (point: Point2D, options?: any) => Circle
    scale: (factor: number, options?: any) => Circle
    rotate: (angle: number, options?: any) => Circle
  } {
    return {
      move_to: (point: Point2D, options?: any) => {
        // Will be implemented with animation system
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