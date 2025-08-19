import type { VividObject, Point2D, Color, Transform2D } from '../types.js'
import { generateId } from '../utils.js'
import { Text } from './Text.js'
import { Line } from './Line.js'

export interface AxesOptions {
  xMin?: number
  xMax?: number
  yMin?: number
  yMax?: number
  xStep?: number
  yStep?: number
  axisColor?: Color | string
  tickColor?: Color | string
  labelColor?: Color | string
  gridColor?: Color | string
  showGrid?: boolean
  showTickMarks?: boolean
  showLabels?: boolean
  tickSize?: number
  labelSize?: number
  strokeWidth?: number
  gridOpacity?: number
}

export class Axes implements VividObject {
  id: string
  transform: Transform2D
  color: Color
  visible: boolean = true

  private xMin: number
  private xMax: number
  private yMin: number
  private yMax: number
  private xStep: number
  private yStep: number
  private axisColor: Color
  private tickColor: Color
  private labelColor: Color
  private gridColor: Color
  private showGrid: boolean
  private showTickMarks: boolean
  private showLabels: boolean
  private tickSize: number
  private labelSize: number
  private strokeWidth: number
  private gridOpacity: number

  constructor(options: AxesOptions = {}) {
    this.id = generateId()
    
    // Default range: -5 to 5 on both axes
    this.xMin = options.xMin ?? -5
    this.xMax = options.xMax ?? 5
    this.yMin = options.yMin ?? -5
    this.yMax = options.yMax ?? 5
    
    // Default step size
    this.xStep = options.xStep ?? 1
    this.yStep = options.yStep ?? 1
    
    // Colors
    this.axisColor = this.parseColor(options.axisColor ?? '#ffffff')
    this.tickColor = this.parseColor(options.tickColor ?? '#cccccc')
    this.labelColor = this.parseColor(options.labelColor ?? '#cccccc')
    this.gridColor = this.parseColor(options.gridColor ?? '#444444')
    this.color = this.axisColor
    
    // Display options
    this.showGrid = options.showGrid ?? true
    this.showTickMarks = options.showTickMarks ?? true
    this.showLabels = options.showLabels ?? true
    this.tickSize = options.tickSize ?? 0.1
    this.labelSize = options.labelSize ?? 14
    this.strokeWidth = options.strokeWidth ?? 2
    this.gridOpacity = options.gridOpacity ?? 0.3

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
    
    // Apply transform
    const scale = 80 // Scale for visibility
    ctx.translate(this.transform.translate.x * scale, this.transform.translate.y * scale)
    ctx.scale(this.transform.scale.x, this.transform.scale.y)
    ctx.rotate(this.transform.rotate)

    // Draw grid lines if enabled
    if (this.showGrid) {
      this.drawGrid(ctx, scale)
    }

    // Draw main axes
    this.drawAxes(ctx, scale)

    // Draw tick marks if enabled
    if (this.showTickMarks) {
      this.drawTickMarks(ctx, scale)
    }

    // Draw labels if enabled
    if (this.showLabels) {
      this.drawLabels(ctx, scale)
    }

    ctx.restore()
  }

  private drawGrid(ctx: CanvasRenderingContext2D, scale: number): void {
    ctx.strokeStyle = `rgba(${Math.round(this.gridColor.r * 255)}, ${Math.round(this.gridColor.g * 255)}, ${Math.round(this.gridColor.b * 255)}, ${this.gridOpacity})`
    ctx.lineWidth = 1
    
    // Vertical grid lines
    for (let x = this.xMin; x <= this.xMax; x += this.xStep) {
      if (x === 0) continue // Skip center line (will be drawn as axis)
      ctx.beginPath()
      ctx.moveTo(x * scale, this.yMin * scale)
      ctx.lineTo(x * scale, this.yMax * scale)
      ctx.stroke()
    }
    
    // Horizontal grid lines
    for (let y = this.yMin; y <= this.yMax; y += this.yStep) {
      if (y === 0) continue // Skip center line (will be drawn as axis)
      ctx.beginPath()
      ctx.moveTo(this.xMin * scale, y * scale)
      ctx.lineTo(this.xMax * scale, y * scale)
      ctx.stroke()
    }
  }

  private drawAxes(ctx: CanvasRenderingContext2D, scale: number): void {
    ctx.strokeStyle = `rgba(${Math.round(this.axisColor.r * 255)}, ${Math.round(this.axisColor.g * 255)}, ${Math.round(this.axisColor.b * 255)}, ${this.axisColor.a})`
    ctx.lineWidth = this.strokeWidth
    
    // X-axis (horizontal line at y = 0)
    ctx.beginPath()
    ctx.moveTo(this.xMin * scale, 0)
    ctx.lineTo(this.xMax * scale, 0)
    ctx.stroke()
    
    // Y-axis (vertical line at x = 0)
    ctx.beginPath()
    ctx.moveTo(0, this.yMin * scale)
    ctx.lineTo(0, this.yMax * scale)
    ctx.stroke()

    // Add arrow heads
    this.drawArrowHead(ctx, this.xMax * scale, 0, 0, scale * 0.15) // X-axis arrow
    this.drawArrowHead(ctx, 0, this.yMax * scale, Math.PI / 2, scale * 0.15) // Y-axis arrow
  }

  private drawArrowHead(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number, size: number): void {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(-size, -size / 2)
    ctx.lineTo(-size, size / 2)
    ctx.closePath()
    ctx.fillStyle = ctx.strokeStyle
    ctx.fill()
    
    ctx.restore()
  }

  private drawTickMarks(ctx: CanvasRenderingContext2D, scale: number): void {
    ctx.strokeStyle = `rgba(${Math.round(this.tickColor.r * 255)}, ${Math.round(this.tickColor.g * 255)}, ${Math.round(this.tickColor.b * 255)}, ${this.tickColor.a})`
    ctx.lineWidth = 1
    
    const tickLength = this.tickSize * scale
    
    // X-axis ticks
    for (let x = this.xMin; x <= this.xMax; x += this.xStep) {
      if (x === 0) continue // Skip origin
      ctx.beginPath()
      ctx.moveTo(x * scale, -tickLength / 2)
      ctx.lineTo(x * scale, tickLength / 2)
      ctx.stroke()
    }
    
    // Y-axis ticks
    for (let y = this.yMin; y <= this.yMax; y += this.yStep) {
      if (y === 0) continue // Skip origin
      ctx.beginPath()
      ctx.moveTo(-tickLength / 2, y * scale)
      ctx.lineTo(tickLength / 2, y * scale)
      ctx.stroke()
    }
  }

  private drawLabels(ctx: CanvasRenderingContext2D, scale: number): void {
    ctx.fillStyle = `rgba(${Math.round(this.labelColor.r * 255)}, ${Math.round(this.labelColor.g * 255)}, ${Math.round(this.labelColor.b * 255)}, ${this.labelColor.a})`
    ctx.font = `${this.labelSize}px Arial, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    
    // X-axis labels
    for (let x = this.xMin; x <= this.xMax; x += this.xStep) {
      if (x === 0) continue // Skip origin
      ctx.save()
      ctx.scale(1, -1) // Flip back for readable text
      ctx.fillText(x.toString(), x * scale, -this.labelSize - 5)
      ctx.restore()
    }
    
    // Y-axis labels
    ctx.textAlign = 'right'
    for (let y = this.yMin; y <= this.yMax; y += this.yStep) {
      if (y === 0) continue // Skip origin
      ctx.save()
      ctx.scale(1, -1) // Flip back for readable text
      ctx.fillText(y.toString(), -10, -y * scale)
      ctx.restore()
    }
    
    // Origin label
    ctx.textAlign = 'right'
    ctx.save()
    ctx.scale(1, -1) // Flip back for readable text
    ctx.fillText('0', -5, this.labelSize + 5)
    ctx.restore()
  }

  getBounds(): { min: Point2D; max: Point2D } {
    return {
      min: { 
        x: this.xMin * this.transform.scale.x + this.transform.translate.x, 
        y: this.yMin * this.transform.scale.y + this.transform.translate.y 
      },
      max: { 
        x: this.xMax * this.transform.scale.x + this.transform.translate.x, 
        y: this.yMax * this.transform.scale.y + this.transform.translate.y 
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

  // Axes-specific methods
  setRange(xMin: number, xMax: number, yMin: number, yMax: number): this {
    this.xMin = xMin
    this.xMax = xMax
    this.yMin = yMin
    this.yMax = yMax
    return this
  }

  setXRange(min: number, max: number): this {
    this.xMin = min
    this.xMax = max
    return this
  }

  setYRange(min: number, max: number): this {
    this.yMin = min
    this.yMax = max
    return this
  }

  setStep(xStep: number, yStep?: number): this {
    this.xStep = xStep
    this.yStep = yStep ?? xStep
    return this
  }

  // Coordinate conversion methods
  coordsToPoint(x: number, y: number): Point2D {
    return {
      x: x + this.transform.translate.x,
      y: y + this.transform.translate.y
    }
  }

  pointToCoords(point: Point2D): Point2D {
    return {
      x: point.x - this.transform.translate.x,
      y: point.y - this.transform.translate.y
    }
  }

  // Animation property getters
  get animate(): {
    move_to: (point: Point2D, options?: any) => Axes
    scale: (factor: number, options?: any) => Axes
    rotate: (angle: number, options?: any) => Axes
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
}