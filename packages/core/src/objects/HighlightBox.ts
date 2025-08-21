import type { VividObject, Point2D, Color, Transform2D, Scale2D } from '../types.js'
import { generateId } from '../utils.js'
import { CoordinateSystemUtils } from '../CoordinateSystem.js'

export interface HighlightBoxOptions {
  padding?: number
  color?: Color | string
  strokeWidth?: number
  fillOpacity?: number
  cornerRadius?: number
  dashPattern?: number[]
}

export class HighlightBox implements VividObject {
  id: string
  transform: Transform2D
  color: Color
  visible: boolean = true
  coordinateSystem?: VividObject

  protected target: VividObject
  protected padding: number
  protected strokeWidth: number
  protected fillOpacity: number
  protected cornerRadius: number
  protected dashPattern: number[]

  constructor(target: VividObject, options: HighlightBoxOptions = {}) {
    this.id = generateId()
    this.target = target
    this.padding = options.padding ?? 0.2
    this.strokeWidth = options.strokeWidth ?? 2
    this.fillOpacity = options.fillOpacity ?? 0.1
    this.cornerRadius = options.cornerRadius ?? 0.1
    this.dashPattern = options.dashPattern ?? []

    this.color = this.parseColor(options.color ?? '#ffff00')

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
    // HighlightBox follows its target automatically
  }

  render(ctx: CanvasRenderingContext2D): void {
    if (!this.visible || !this.target.visible) return

    ctx.save()

    // Apply world transform (including coordinate system)
    const worldTransform = this.getWorldTransform()
    const scale = CoordinateSystemUtils.getEffectiveScale2D(this)
    CoordinateSystemUtils.applyTransformToContextWithScale2D(ctx, worldTransform, scale)

    // Get target bounds
    const bounds = this.target.getBounds()
    const width = (bounds.max.x - bounds.min.x + this.padding * 2) * 80
    const height = (bounds.max.y - bounds.min.y + this.padding * 2) * 80
    const x = (bounds.min.x - this.padding) * 80
    const y = (bounds.min.y - this.padding) * 80

    // Set styles
    ctx.strokeStyle = `rgba(${Math.round(this.color.r * 255)}, ${Math.round(this.color.g * 255)}, ${Math.round(this.color.b * 255)}, ${this.color.a})`
    ctx.fillStyle = `rgba(${Math.round(this.color.r * 255)}, ${Math.round(this.color.g * 255)}, ${Math.round(this.color.b * 255)}, ${this.fillOpacity})`
    ctx.lineWidth = this.strokeWidth

    // Set dash pattern if specified
    if (this.dashPattern.length > 0) {
      ctx.setLineDash(this.dashPattern)
    }

    // Draw rounded rectangle
    if (this.cornerRadius > 0) {
      this.drawRoundedRect(ctx, x, y, width, height, this.cornerRadius * 80)
    } else {
      ctx.rect(x, y, width, height)
    }

    // Fill and stroke
    ctx.fill()
    ctx.stroke()

    // Reset dash pattern
    ctx.setLineDash([])

    ctx.restore()
  }

  private drawRoundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number): void {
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
    ctx.closePath()
  }

  getBounds(): { min: Point2D; max: Point2D } {
    const targetBounds = this.target.getBounds()
    return {
      min: { 
        x: targetBounds.min.x - this.padding + this.transform.translate.x,
        y: targetBounds.min.y - this.padding + this.transform.translate.y
      },
      max: { 
        x: targetBounds.max.x + this.padding + this.transform.translate.x,
        y: targetBounds.max.y + this.padding + this.transform.translate.y
      }
    }
  }

  // Manim-like positioning methods
  moveTo(point: Point2D): this {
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

  // Update target
  setTarget(target: VividObject): this {
    this.target = target
    return this
  }

  // Style updates
  setPadding(padding: number): this {
    this.padding = padding
    return this
  }

  setColor(color: Color | string): this {
    this.color = this.parseColor(color)
    return this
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

export class UnderlineBox extends HighlightBox {
  constructor(target: VividObject, options: HighlightBoxOptions = {}) {
    super(target, {
      padding: 0.05,
      fillOpacity: 0,
      strokeWidth: 3,
      ...options
    })
  }

  render(ctx: CanvasRenderingContext2D): void {
    if (!this.visible || !this.target.visible) return

    ctx.save()

    // Apply world transform (including coordinate system)
    const worldTransform = this.getWorldTransform()
    const scale = CoordinateSystemUtils.getEffectiveScale2D(this)
    CoordinateSystemUtils.applyTransformToContextWithScale2D(ctx, worldTransform, scale)

    // Get target bounds
    const bounds = this.target.getBounds()
    const width = (bounds.max.x - bounds.min.x + this.padding * 2) * 80
    const x = (bounds.min.x - this.padding) * 80
    const y = (bounds.max.y + this.padding) * 80 // Bottom of the target

    // Set styles
    ctx.strokeStyle = `rgba(${Math.round(this.color.r * 255)}, ${Math.round(this.color.g * 255)}, ${Math.round(this.color.b * 255)}, ${this.color.a})`
    ctx.lineWidth = this.strokeWidth

    // Set dash pattern if specified
    if (this.dashPattern.length > 0) {
      ctx.setLineDash(this.dashPattern)
    }

    // Draw underline
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + width, y)
    ctx.stroke()

    // Reset dash pattern
    ctx.setLineDash([])

    ctx.restore()
  }
}