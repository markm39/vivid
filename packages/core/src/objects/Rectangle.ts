import type { VividObject, Point2D, Color, Transform2D, Scale2D } from '../types.js'
import { generateId } from '../utils.js'
import { CoordinateSystemUtils } from '../CoordinateSystem.js'

export interface RectangleOptions {
  width?: number
  height?: number
  color?: Color | string
  fillOpacity?: number
  strokeWidth?: number
  strokeColor?: Color | string
  cornerRadius?: number
}

export class Rectangle implements VividObject {
  id: string
  transform: Transform2D
  color: Color
  visible: boolean = true
  coordinateSystem?: VividObject

  width: number
  height: number
  private fillOpacity: number
  private strokeWidth: number
  private strokeColor: Color
  private cornerRadius: number

  constructor(options: RectangleOptions = {}) {
    this.id = generateId()
    this.width = options.width ?? 2
    this.height = options.height ?? 1
    this.color = this.parseColor(options.color ?? '#3b82f6')
    this.fillOpacity = options.fillOpacity ?? 0.8
    this.strokeWidth = options.strokeWidth ?? 2
    this.strokeColor = this.parseColor(options.strokeColor ?? '#1e40af')
    this.cornerRadius = options.cornerRadius ?? 0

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
        r: parseInt(hex.substring(0, 2), 16) / 255,
        g: parseInt(hex.substring(2, 4), 16) / 255,
        b: parseInt(hex.substring(4, 6), 16) / 255,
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
    
    // Apply world transform (including coordinate system)
    const worldTransform = this.getWorldTransform()
    const scale = CoordinateSystemUtils.getEffectiveScale2D(this)
    CoordinateSystemUtils.applyTransformToContextWithScale2D(ctx, worldTransform, scale)

    const width = this.width * scale.x
    const height = this.height * scale.y
    const x = -width / 2  // Center the rectangle
    const y = -height / 2

    // Draw rectangle (with optional corner radius)
    if (this.cornerRadius > 0) {
      const avgScale = (scale.x + scale.y) / 2
      const radius = this.cornerRadius * avgScale
      ctx.beginPath()
      ctx.moveTo(x + radius, y)
      ctx.lineTo(x + width - radius, y)
      ctx.quadraticCurveTo(x + width, y, x + width, y + radius)
      ctx.lineTo(x + width, y + height - radius)
      ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
      ctx.lineTo(x + radius, y + height)
      ctx.quadraticCurveTo(x, y + height, x, y + height - radius)
      ctx.lineTo(x, y + radius)
      ctx.quadraticCurveTo(x, y, x + radius, y)
    } else {
      ctx.beginPath()
      ctx.rect(x, y, width, height)
    }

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
    const w = this.width * this.transform.scale.x / 2
    const h = this.height * this.transform.scale.y / 2
    return {
      min: { 
        x: this.transform.translate.x - w, 
        y: this.transform.translate.y - h 
      },
      max: { 
        x: this.transform.translate.x + w, 
        y: this.transform.translate.y + h 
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

  // Rectangle-specific methods
  setSize(width: number, height: number): this {
    this.width = width
    this.height = height
    return this
  }

  setCornerRadius(radius: number): this {
    this.cornerRadius = radius
    return this
  }

  // Animation property getters
  get animate(): {
    move_to: (point: Point2D, options?: any) => Rectangle
    scale: (factor: number, options?: any) => Rectangle
    rotate: (angle: number, options?: any) => Rectangle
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