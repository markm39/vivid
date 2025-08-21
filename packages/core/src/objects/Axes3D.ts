import type { VividObject, Point2D, Point3D, Color, Transform2D, Camera3D, Scale2D } from '../types.js'
import { generateId } from '../utils.js'
import { CoordinateSystemUtils } from '../CoordinateSystem.js'

export interface Axes3DOptions {
  xMin?: number
  xMax?: number
  yMin?: number
  yMax?: number
  zMin?: number
  zMax?: number
  xStep?: number
  yStep?: number
  zStep?: number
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

export class Axes3D implements VividObject {
  id: string
  transform: Transform2D
  color: Color
  visible: boolean = true
  coordinateSystem?: VividObject

  private xMin: number
  private xMax: number
  private yMin: number
  private yMax: number
  private zMin: number
  private zMax: number
  private xStep: number
  private yStep: number
  private zStep: number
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

  // 3D Camera position (managed by Scene)
  private cameraPosition: Point3D = { x: 2.5, y: 2.5, z: 3.54 }

  constructor(options: Axes3DOptions = {}) {
    this.id = generateId()
    
    // Default range: -3 to 3 on all axes
    this.xMin = options.xMin ?? -3
    this.xMax = options.xMax ?? 3
    this.yMin = options.yMin ?? -3
    this.yMax = options.yMax ?? 3
    this.zMin = options.zMin ?? -3
    this.zMax = options.zMax ?? 3
    
    // Default step size
    this.xStep = options.xStep ?? 1
    this.yStep = options.yStep ?? 1
    this.zStep = options.zStep ?? 1
    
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
    this.labelSize = options.labelSize ?? 12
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
        r: parseInt(hex.substring(0, 2), 16) / 255,
        g: parseInt(hex.substring(2, 4), 16) / 255,
        b: parseInt(hex.substring(4, 6), 16) / 255,
        a: 1
      }
    }
    return color
  }

  // 3D to 2D projection using camera position
  private project3Dto2D(point3D: Point3D): Point2D {
    // Get camera position from spherical coordinates
    const camX = this.cameraPosition.x
    const camY = this.cameraPosition.y
    const camZ = this.cameraPosition.z
    
    // Simple orthographic projection from camera direction
    // This creates a view transformation based on camera position
    const scale = CoordinateSystemUtils.getEffectiveScale2D(this)
    const avgScale = (scale.x + scale.y) / 2
    
    // Calculate view angles from camera position
    const theta = Math.atan2(camY, camX) // Rotation around Z-axis
    const phi = Math.atan2(camZ, Math.sqrt(camX * camX + camY * camY)) // Elevation
    
    // Apply rotation based on camera angles to make Z point up
    const cosTheta = Math.cos(theta)
    const sinTheta = Math.sin(theta)
    const cosPhi = Math.cos(phi)
    const sinPhi = Math.sin(phi)
    
    // First rotate around Z axis (theta)
    const x1 = point3D.x * cosTheta + point3D.y * sinTheta
    const y1 = -point3D.x * sinTheta + point3D.y * cosTheta
    const z1 = point3D.z
    
    // Then tilt by elevation (phi) to show Z pointing up
    const x2 = x1
    const y2 = y1 * cosPhi + z1 * sinPhi  // Z contributes to Y (upward)
    
    return {
      x: x2 * avgScale,
      y: y2 * avgScale
    }
  }

  update(deltaTime: number): void {
    // Could add camera animations here
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.save()
    
    // Apply world transform (including coordinate system)
    const worldTransform = this.getWorldTransform()
    const scale = CoordinateSystemUtils.getEffectiveScale2D(this)
    CoordinateSystemUtils.applyTransformToContextWithScale2D(ctx, worldTransform, scale)

    // Draw 3D axes (no scale parameter needed)
    this.draw3DAxes(ctx)

    // Draw grid if enabled
    if (this.showGrid) {
      this.draw3DGrid(ctx)
    }

    // Draw tick marks and labels if enabled
    if (this.showTickMarks) {
      this.draw3DTickMarks(ctx)
    }

    if (this.showLabels) {
      this.draw3DLabels(ctx)
    }

    ctx.restore()
  }

  private draw3DAxes(ctx: CanvasRenderingContext2D): void {
    ctx.lineWidth = this.strokeWidth
    
    // X-axis (red)
    ctx.strokeStyle = '#ff6b6b'
    this.drawLine3D(ctx, { x: this.xMin, y: 0, z: 0 }, { x: this.xMax, y: 0, z: 0 })
    this.drawArrowHead3D(ctx, { x: this.xMax, y: 0, z: 0 }, { x: 1, y: 0, z: 0 })
    
    // Y-axis (green)
    ctx.strokeStyle = '#51cf66'
    this.drawLine3D(ctx, { x: 0, y: this.yMin, z: 0 }, { x: 0, y: this.yMax, z: 0 })
    this.drawArrowHead3D(ctx, { x: 0, y: this.yMax, z: 0 }, { x: 0, y: 1, z: 0 })
    
    // Z-axis (blue)
    ctx.strokeStyle = '#339af0'
    this.drawLine3D(ctx, { x: 0, y: 0, z: this.zMin }, { x: 0, y: 0, z: this.zMax })
    this.drawArrowHead3D(ctx, { x: 0, y: 0, z: this.zMax }, { x: 0, y: 0, z: 1 })
  }

  private draw3DGrid(ctx: CanvasRenderingContext2D): void {
    ctx.strokeStyle = `rgba(${Math.round(this.gridColor.r * 255)}, ${Math.round(this.gridColor.g * 255)}, ${Math.round(this.gridColor.b * 255)}, ${this.gridOpacity})`
    ctx.lineWidth = 1
    
    // XY plane grid lines
    for (let x = this.xMin; x <= this.xMax; x += this.xStep) {
      if (x !== 0) this.drawLine3D(ctx, { x, y: this.yMin, z: 0 }, { x, y: this.yMax, z: 0 })
    }
    for (let y = this.yMin; y <= this.yMax; y += this.yStep) {
      if (y !== 0) this.drawLine3D(ctx, { x: this.xMin, y, z: 0 }, { x: this.xMax, y, z: 0 })
    }
    
    // XZ plane grid lines
    for (let x = this.xMin; x <= this.xMax; x += this.xStep) {
      if (x !== 0) this.drawLine3D(ctx, { x, y: 0, z: this.zMin }, { x, y: 0, z: this.zMax })
    }
    for (let z = this.zMin; z <= this.zMax; z += this.zStep) {
      if (z !== 0) this.drawLine3D(ctx, { x: this.xMin, y: 0, z }, { x: this.xMax, y: 0, z })
    }
    
    // YZ plane grid lines
    for (let y = this.yMin; y <= this.yMax; y += this.yStep) {
      if (y !== 0) this.drawLine3D(ctx, { x: 0, y, z: this.zMin }, { x: 0, y, z: this.zMax })
    }
    for (let z = this.zMin; z <= this.zMax; z += this.zStep) {
      if (z !== 0) this.drawLine3D(ctx, { x: 0, y: this.yMin, z }, { x: 0, y: this.yMax, z })
    }
  }

  private draw3DTickMarks(ctx: CanvasRenderingContext2D): void {
    ctx.strokeStyle = `rgba(${Math.round(this.tickColor.r * 255)}, ${Math.round(this.tickColor.g * 255)}, ${Math.round(this.tickColor.b * 255)}, ${this.tickColor.a})`
    ctx.lineWidth = 1
    
    const tickLength = this.tickSize
    
    // X-axis ticks
    for (let x = this.xMin; x <= this.xMax; x += this.xStep) {
      if (x !== 0) {
        this.drawLine3D(ctx, { x, y: -tickLength / 2, z: 0 }, { x, y: tickLength / 2, z: 0 })
      }
    }
    
    // Y-axis ticks
    for (let y = this.yMin; y <= this.yMax; y += this.yStep) {
      if (y !== 0) {
        this.drawLine3D(ctx, { x: -tickLength / 2, y, z: 0 }, { x: tickLength / 2, y, z: 0 })
      }
    }
    
    // Z-axis ticks
    for (let z = this.zMin; z <= this.zMax; z += this.zStep) {
      if (z !== 0) {
        this.drawLine3D(ctx, { x: 0, y: -tickLength / 2, z }, { x: 0, y: tickLength / 2, z })
      }
    }
  }

  private draw3DLabels(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = `rgba(${Math.round(this.labelColor.r * 255)}, ${Math.round(this.labelColor.g * 255)}, ${Math.round(this.labelColor.b * 255)}, ${this.labelColor.a})`
    ctx.font = `${this.labelSize}px Arial, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    
    // Axis labels
    this.drawText3D(ctx, 'X', { x: this.xMax + 0.3, y: 0, z: 0 }, '#ff6b6b')
    this.drawText3D(ctx, 'Y', { x: 0, y: this.yMax + 0.3, z: 0 }, '#51cf66')
    this.drawText3D(ctx, 'Z', { x: 0, y: 0, z: this.zMax + 0.3 }, '#339af0')
    
    // Number labels (simplified for readability)
    for (let x = this.xMin; x <= this.xMax; x += this.xStep) {
      if (x !== 0) {
        this.drawText3D(ctx, x.toString(), { x, y: -0.3, z: 0 })
      }
    }
    for (let y = this.yMin; y <= this.yMax; y += this.yStep) {
      if (y !== 0) {
        this.drawText3D(ctx, y.toString(), { x: -0.3, y, z: 0 })
      }
    }
    for (let z = this.zMin; z <= this.zMax; z += this.zStep) {
      if (z !== 0) {
        this.drawText3D(ctx, z.toString(), { x: 0, y: -0.3, z })
      }
    }
  }

  private drawLine3D(ctx: CanvasRenderingContext2D, start: Point3D, end: Point3D): void {
    const start2D = this.project3Dto2D(start)
    const end2D = this.project3Dto2D(end)
    
    ctx.beginPath()
    ctx.moveTo(start2D.x, start2D.y)
    ctx.lineTo(end2D.x, end2D.y)
    ctx.stroke()
  }

  private drawArrowHead3D(ctx: CanvasRenderingContext2D, position: Point3D, direction: Point3D): void {
    const pos2D = this.project3Dto2D(position)
    const dirEnd = this.project3Dto2D({
      x: position.x + direction.x * 0.2,
      y: position.y + direction.y * 0.2,
      z: position.z + direction.z * 0.2
    })
    
    const angle = Math.atan2(dirEnd.y - pos2D.y, dirEnd.x - pos2D.x)
    const size = 8
    
    ctx.save()
    ctx.translate(pos2D.x, pos2D.y)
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

  private drawText3D(ctx: CanvasRenderingContext2D, text: string, position: Point3D, color?: string): void {
    const pos2D = this.project3Dto2D(position)
    
    ctx.save()
    ctx.scale(1, -1) // Flip for readable text
    if (color) ctx.fillStyle = color
    ctx.fillText(text, pos2D.x, -pos2D.y)
    ctx.restore()
  }

  getBounds(): { min: Point2D; max: Point2D } {
    // Return 2D bounds of the projected 3D space
    return {
      min: { x: -5, y: -5 },
      max: { x: 5, y: 5 }
    }
  }

  // Camera controls (managed by Scene)
  setCameraPosition(position: Point3D): this {
    this.cameraPosition = { ...position }
    return this
  }

  orbitCamera(theta: number, phi: number, radius: number = 5): this {
    const cosTheta = Math.cos(theta)
    const sinTheta = Math.sin(theta)
    const cosPhi = Math.cos(phi)
    const sinPhi = Math.sin(phi)
    
    this.cameraPosition = {
      x: radius * cosTheta * cosPhi,
      y: radius * sinTheta * cosPhi,
      z: radius * sinPhi
    }
    return this
  }

  // Manim-like positioning methods (for 2D transform)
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
    move_to: (point: Point2D, options?: any) => Axes3D
    scale: (factor: number, options?: any) => Axes3D
    rotate: (angle: number, options?: any) => Axes3D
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