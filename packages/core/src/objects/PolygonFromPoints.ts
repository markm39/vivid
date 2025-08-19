import type { VividObject, Point2D, Color, Transform2D } from '../types.js'
import { generateId } from '../utils.js'

export interface PolygonFromPointsOptions {
  points?: Point2D[]
  color?: Color | string
  fillOpacity?: number
  strokeWidth?: number
  strokeColor?: Color | string
  closed?: boolean
  smooth?: boolean
  showPoints?: boolean
  pointSize?: number
  pointColor?: Color | string
}

export class PolygonFromPoints implements VividObject {
  id: string
  transform: Transform2D
  color: Color
  visible: boolean = true

  points: Point2D[]
  private fillOpacity: number
  private strokeWidth: number
  private strokeColor: Color
  private closed: boolean
  private smooth: boolean
  private showPoints: boolean
  private pointSize: number
  private pointColor: Color

  constructor(points: Point2D[] = [], options: PolygonFromPointsOptions = {}) {
    this.id = generateId()
    this.points = points.map(p => ({ ...p })) // Deep copy
    this.color = this.parseColor(options.color ?? '#3b82f6')
    this.fillOpacity = options.fillOpacity ?? 0.3
    this.strokeWidth = options.strokeWidth ?? 2
    this.strokeColor = this.parseColor(options.strokeColor ?? '#1e40af')
    this.closed = options.closed ?? true
    this.smooth = options.smooth ?? false
    this.showPoints = options.showPoints ?? false
    this.pointSize = options.pointSize ?? 4
    this.pointColor = this.parseColor(options.pointColor ?? '#ef4444')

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
    if (this.points.length < 2) return

    ctx.save()
    
    // Apply transform
    const scale = 80 // Scale for visibility
    ctx.translate(this.transform.translate.x * scale, this.transform.translate.y * scale)
    ctx.scale(this.transform.scale.x, this.transform.scale.y)
    ctx.rotate(this.transform.rotate)

    // Draw the polygon/polyline
    this.drawShape(ctx, scale)

    // Draw individual points if enabled
    if (this.showPoints) {
      this.drawPoints(ctx, scale)
    }

    ctx.restore()
  }

  private drawShape(ctx: CanvasRenderingContext2D, scale: number): void {
    ctx.beginPath()

    if (this.smooth && this.points.length > 2) {
      // Draw smooth curves using quadratic curves
      ctx.moveTo(this.points[0].x * scale, this.points[0].y * scale)
      
      for (let i = 1; i < this.points.length - 1; i++) {
        const prev = this.points[i - 1]
        const curr = this.points[i]
        const next = this.points[i + 1]
        
        // Calculate control points for smooth curve
        const cp1x = curr.x * scale
        const cp1y = curr.y * scale
        const x = (curr.x + next.x) / 2 * scale
        const y = (curr.y + next.y) / 2 * scale
        
        ctx.quadraticCurveTo(cp1x, cp1y, x, y)
      }
      
      // Handle last point
      if (this.closed && this.points.length > 2) {
        const lastPoint = this.points[this.points.length - 1]
        const firstPoint = this.points[0]
        ctx.quadraticCurveTo(lastPoint.x * scale, lastPoint.y * scale, firstPoint.x * scale, firstPoint.y * scale)
      } else {
        const lastPoint = this.points[this.points.length - 1]
        ctx.lineTo(lastPoint.x * scale, lastPoint.y * scale)
      }
    } else {
      // Draw straight lines
      ctx.moveTo(this.points[0].x * scale, this.points[0].y * scale)
      
      for (let i = 1; i < this.points.length; i++) {
        ctx.lineTo(this.points[i].x * scale, this.points[i].y * scale)
      }
      
      if (this.closed) {
        ctx.closePath()
      }
    }

    // Fill if closed and has opacity
    if (this.closed && this.fillOpacity > 0) {
      ctx.fillStyle = `rgba(${Math.round(this.color.r * 255)}, ${Math.round(this.color.g * 255)}, ${Math.round(this.color.b * 255)}, ${this.fillOpacity})`
      ctx.fill()
    }

    // Stroke
    if (this.strokeWidth > 0) {
      ctx.strokeStyle = `rgba(${Math.round(this.strokeColor.r * 255)}, ${Math.round(this.strokeColor.g * 255)}, ${Math.round(this.strokeColor.b * 255)}, 1)`
      ctx.lineWidth = this.strokeWidth
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.stroke()
    }
  }

  private drawPoints(ctx: CanvasRenderingContext2D, scale: number): void {
    ctx.fillStyle = `rgba(${Math.round(this.pointColor.r * 255)}, ${Math.round(this.pointColor.g * 255)}, ${Math.round(this.pointColor.b * 255)}, 1)`
    
    for (const point of this.points) {
      ctx.beginPath()
      ctx.arc(point.x * scale, point.y * scale, this.pointSize, 0, Math.PI * 2)
      ctx.fill()
    }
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

  // Polygon-specific methods
  setPoints(points: Point2D[]): this {
    this.points = points.map(p => ({ ...p }))
    return this
  }

  addPoint(point: Point2D): this {
    this.points.push({ ...point })
    return this
  }

  insertPoint(index: number, point: Point2D): this {
    this.points.splice(index, 0, { ...point })
    return this
  }

  removePoint(index: number): this {
    if (index >= 0 && index < this.points.length) {
      this.points.splice(index, 1)
    }
    return this
  }

  updatePoint(index: number, point: Point2D): this {
    if (index >= 0 && index < this.points.length) {
      this.points[index] = { ...point }
    }
    return this
  }

  getPoints(): Point2D[] {
    return this.points.map(p => ({ ...p }))
  }

  getPointCount(): number {
    return this.points.length
  }

  setClosed(closed: boolean): this {
    this.closed = closed
    return this
  }

  setSmooth(smooth: boolean): this {
    this.smooth = smooth
    return this
  }

  // Utility methods for creating common shapes from points
  static fromDataPoints(xValues: number[], yValues: number[]): PolygonFromPoints {
    if (xValues.length !== yValues.length) {
      throw new Error('x and y arrays must have the same length')
    }
    
    const points = xValues.map((x, i) => ({ x, y: yValues[i] }))
    return new PolygonFromPoints(points, { closed: false })
  }

  static fromFunction(func: (x: number) => number, xMin: number, xMax: number, samples: number = 100): PolygonFromPoints {
    const points: Point2D[] = []
    const step = (xMax - xMin) / samples
    
    for (let i = 0; i <= samples; i++) {
      const x = xMin + i * step
      try {
        const y = func(x)
        if (isFinite(y)) {
          points.push({ x, y })
        }
      } catch (e) {
        // Skip invalid points
      }
    }
    
    return new PolygonFromPoints(points, { closed: false })
  }

  static regularPolygon(sides: number, radius: number = 1, center: Point2D = { x: 0, y: 0 }): PolygonFromPoints {
    const points: Point2D[] = []
    const angleStep = (2 * Math.PI) / sides
    
    for (let i = 0; i < sides; i++) {
      const angle = i * angleStep - Math.PI / 2 // Start from top
      points.push({
        x: center.x + radius * Math.cos(angle),
        y: center.y + radius * Math.sin(angle)
      })
    }
    
    return new PolygonFromPoints(points, { closed: true })
  }

  static star(outerRadius: number = 1, innerRadius: number = 0.5, points: number = 5, center: Point2D = { x: 0, y: 0 }): PolygonFromPoints {
    const vertices: Point2D[] = []
    const angleStep = Math.PI / points
    
    for (let i = 0; i < points * 2; i++) {
      const angle = i * angleStep - Math.PI / 2
      const radius = i % 2 === 0 ? outerRadius : innerRadius
      vertices.push({
        x: center.x + radius * Math.cos(angle),
        y: center.y + radius * Math.sin(angle)
      })
    }
    
    return new PolygonFromPoints(vertices, { closed: true })
  }

  // Animation property getters
  get animate(): {
    move_to: (point: Point2D, options?: any) => PolygonFromPoints
    scale: (factor: number, options?: any) => PolygonFromPoints
    rotate: (angle: number, options?: any) => PolygonFromPoints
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