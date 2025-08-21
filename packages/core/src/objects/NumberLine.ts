import type { VividObject, Point2D, Color, Transform2D, Scale2D } from '../types.js'
import { generateId } from '../utils.js'
import { CoordinateSystemUtils } from '../CoordinateSystem.js'

export interface NumberLineOptions {
  xMin?: number
  xMax?: number
  step?: number
  length?: number
  color?: Color | string
  tickColor?: Color | string
  labelColor?: Color | string
  showLabels?: boolean
  showTicks?: boolean
  tickSize?: number
  labelSize?: number
  strokeWidth?: number
  includeArrow?: boolean
  unitLength?: number
}

export class NumberLine implements VividObject {
  id: string
  transform: Transform2D
  color: Color
  visible: boolean = true
  coordinateSystem?: VividObject

  private xMin: number
  private xMax: number
  private step: number
  private length: number
  private tickColor: Color
  private labelColor: Color
  private showLabels: boolean
  private showTicks: boolean
  private tickSize: number
  private labelSize: number
  private strokeWidth: number
  private includeArrow: boolean
  private unitLength: number

  constructor(options: NumberLineOptions = {}) {
    this.id = generateId()
    
    this.xMin = options.xMin ?? -5
    this.xMax = options.xMax ?? 5
    this.step = options.step ?? 1
    this.length = options.length ?? 10
    this.unitLength = options.unitLength ?? 1
    this.showLabels = options.showLabels ?? true
    this.showTicks = options.showTicks ?? true
    this.tickSize = options.tickSize ?? 0.2
    this.labelSize = options.labelSize ?? 12
    this.strokeWidth = options.strokeWidth ?? 3
    this.includeArrow = options.includeArrow ?? true

    this.color = this.parseColor(options.color ?? '#ffffff')
    this.tickColor = this.parseColor(options.tickColor ?? '#cccccc')
    this.labelColor = this.parseColor(options.labelColor ?? '#cccccc')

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

  private numberToPosition(value: number): number {
    // Convert number to position along the line
    const range = this.xMax - this.xMin
    const normalizedPosition = (value - this.xMin) / range
    return (normalizedPosition - 0.5) * this.length
  }

  private positionToNumber(position: number): number {
    // Convert position back to number
    const normalizedPosition = (position / this.length) + 0.5
    return this.xMin + normalizedPosition * (this.xMax - this.xMin)
  }

  update(deltaTime: number): void {
    // NumberLine doesn't need regular updates
  }

  render(ctx: CanvasRenderingContext2D): void {
    if (!this.visible) return

    ctx.save()

    // Apply world transform (including coordinate system)
    const worldTransform = this.getWorldTransform()
    const scale = CoordinateSystemUtils.getEffectiveScale2D(this)
    CoordinateSystemUtils.applyTransformToContextWithScale2D(ctx, worldTransform, scale)

    // Draw main line
    ctx.strokeStyle = `rgba(${Math.round(this.color.r * 255)}, ${Math.round(this.color.g * 255)}, ${Math.round(this.color.b * 255)}, ${this.color.a})`
    ctx.lineWidth = this.strokeWidth
    ctx.lineCap = 'round'

    const halfLength = this.length * scale.x / 2
    
    ctx.beginPath()
    ctx.moveTo(-halfLength, 0)
    ctx.lineTo(halfLength, 0)
    ctx.stroke()

    // Draw arrow if enabled
    if (this.includeArrow) {
      const arrowSize = 15
      ctx.beginPath()
      ctx.moveTo(halfLength, 0)
      ctx.lineTo(halfLength - arrowSize, -arrowSize / 2)
      ctx.lineTo(halfLength - arrowSize, arrowSize / 2)
      ctx.closePath()
      ctx.fillStyle = ctx.strokeStyle
      ctx.fill()
    }

    // Draw ticks and labels
    if (this.showTicks || this.showLabels) {
      ctx.strokeStyle = `rgba(${Math.round(this.tickColor.r * 255)}, ${Math.round(this.tickColor.g * 255)}, ${Math.round(this.tickColor.b * 255)}, ${this.tickColor.a})`
      ctx.fillStyle = `rgba(${Math.round(this.labelColor.r * 255)}, ${Math.round(this.labelColor.g * 255)}, ${Math.round(this.labelColor.b * 255)}, ${this.labelColor.a})`
      ctx.lineWidth = 1
      ctx.font = `${this.labelSize}px Arial, sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'

      for (let value = this.xMin; value <= this.xMax; value += this.step) {
        const position = this.numberToPosition(value) * 80

        // Draw tick mark
        if (this.showTicks) {
          ctx.beginPath()
          const avgScale = (scale.x + scale.y) / 2
          ctx.moveTo(position, -this.tickSize * avgScale / 2)
          ctx.lineTo(position, this.tickSize * avgScale / 2)
          ctx.stroke()
        }

        // Draw label
        if (this.showLabels) {
          ctx.save()
          ctx.scale(1, -1) // Flip for readable text
          const avgScale = (scale.x + scale.y) / 2
          ctx.fillText(value.toString(), position, this.tickSize * avgScale / 2 + 5)
          ctx.restore()
        }
      }
    }

    ctx.restore()
  }

  getBounds(): { min: Point2D; max: Point2D } {
    const halfLength = this.length / 2
    const labelHeight = this.showLabels ? this.labelSize / 80 + 0.2 : 0

    return {
      min: { 
        x: this.transform.translate.x - halfLength,
        y: this.transform.translate.y - this.tickSize / 2 - labelHeight
      },
      max: { 
        x: this.transform.translate.x + halfLength,
        y: this.transform.translate.y + this.tickSize / 2
      }
    }
  }

  // NumberLine utility methods
  pointFromNumber(value: number): Point2D {
    const position = this.numberToPosition(value)
    return {
      x: this.transform.translate.x + position,
      y: this.transform.translate.y
    }
  }

  numberFromPoint(point: Point2D): number {
    const relativePosition = point.x - this.transform.translate.x
    return this.positionToNumber(relativePosition)
  }

  addNumber(value: number, color?: Color | string): NumberLineMarker {
    return new NumberLineMarker(this, value, { color })
  }

  setRange(xMin: number, xMax: number): this {
    this.xMin = xMin
    this.xMax = xMax
    return this
  }

  getRange(): { min: number; max: number } {
    return { min: this.xMin, max: this.xMax }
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

  // Coordinate system methods
  setCoordinateSystem(axes: VividObject): this {
    this.coordinateSystem = axes
    return this
  }

  getWorldTransform(): Transform2D {
    return CoordinateSystemUtils.getWorldTransform(this)
  }
}

export interface NumberLineMarkerOptions {
  color?: Color | string
  size?: number
  style?: 'dot' | 'arrow' | 'line'
  label?: string
}

export class NumberLineMarker implements VividObject {
  id: string
  transform: Transform2D
  color: Color
  visible: boolean = true
  coordinateSystem?: VividObject

  private numberLine: NumberLine
  private value: number
  private size: number
  private style: 'dot' | 'arrow' | 'line'
  private label: string | null

  constructor(numberLine: NumberLine, value: number, options: NumberLineMarkerOptions = {}) {
    this.id = generateId()
    this.numberLine = numberLine
    this.value = value
    this.size = options.size ?? 0.15
    this.style = options.style ?? 'dot'
    this.label = options.label ?? null

    this.color = this.parseColor(options.color ?? '#ff6b6b')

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
    // Marker follows the number line position
    const position = this.numberLine.pointFromNumber(this.value)
    this.transform.translate = position
  }

  render(ctx: CanvasRenderingContext2D): void {
    if (!this.visible) return

    ctx.save()

    // Apply world transform (including coordinate system)
    const worldTransform = this.getWorldTransform()
    const scale = CoordinateSystemUtils.getEffectiveScale2D(this)
    CoordinateSystemUtils.applyTransformToContextWithScale2D(ctx, worldTransform, scale)

    ctx.fillStyle = `rgba(${Math.round(this.color.r * 255)}, ${Math.round(this.color.g * 255)}, ${Math.round(this.color.b * 255)}, ${this.color.a})`
    ctx.strokeStyle = ctx.fillStyle

    switch (this.style) {
      case 'dot':
        ctx.beginPath()
        ctx.arc(0, 0, this.size * 80, 0, 2 * Math.PI)
        ctx.fill()
        break
      
      case 'arrow':
        const arrowSize = this.size * 80
        ctx.beginPath()
        ctx.moveTo(0, -arrowSize)
        ctx.lineTo(-arrowSize / 2, -arrowSize * 2)
        ctx.lineTo(arrowSize / 2, -arrowSize * 2)
        ctx.closePath()
        ctx.fill()
        break
      
      case 'line':
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.moveTo(0, -this.size * 80)
        ctx.lineTo(0, this.size * 80)
        ctx.stroke()
        break
    }

    // Draw label if specified
    if (this.label) {
      ctx.save()
      ctx.scale(1, -1)
      ctx.font = '12px Arial, sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'bottom'
      ctx.fillText(this.label, 0, -this.size * 80 - 5)
      ctx.restore()
    }

    ctx.restore()
  }

  getBounds(): { min: Point2D; max: Point2D } {
    return {
      min: { 
        x: this.transform.translate.x - this.size,
        y: this.transform.translate.y - this.size
      },
      max: { 
        x: this.transform.translate.x + this.size,
        y: this.transform.translate.y + this.size
      }
    }
  }

  setValue(value: number): this {
    this.value = value
    return this
  }

  getValue(): number {
    return this.value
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

  // Coordinate system methods
  setCoordinateSystem(axes: VividObject): this {
    this.coordinateSystem = axes
    return this
  }

  getWorldTransform(): Transform2D {
    return CoordinateSystemUtils.getWorldTransform(this)
  }
}