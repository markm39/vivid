import type { VividObject, Point2D, Point3D, Color, Transform2D, Camera3D, Scale2D } from '../types.js'
import { generateId } from '../utils.js'
import { CoordinateSystemUtils } from '../CoordinateSystem.js'

export interface Vector3DOptions {
  start?: Point3D
  end?: Point3D
  color?: Color | string
  strokeWidth?: number
  arrowSize?: number
  showComponents?: boolean
  componentColors?: {
    x?: Color | string
    y?: Color | string
    z?: Color | string
  }
}

export class Vector3D implements VividObject {
  id: string
  transform: Transform2D
  color: Color
  visible: boolean = true
  coordinateSystem?: VividObject

  private start: Point3D
  private end: Point3D
  private strokeWidth: number
  private arrowSize: number
  private showComponents: boolean
  private componentColors: {
    x: Color
    y: Color
    z: Color
  }

  // 3D Camera position (managed by Scene)
  private cameraPosition: Point3D = { x: 2.5, y: 2.5, z: 3.54 }

  constructor(start: Point3D = { x: 0, y: 0, z: 0 }, end: Point3D = { x: 1, y: 1, z: 1 }, options: Vector3DOptions = {}) {
    this.id = generateId()
    this.start = start
    this.end = end
    this.color = this.parseColor(options.color ?? '#3b82f6')
    this.strokeWidth = options.strokeWidth ?? 3
    this.arrowSize = options.arrowSize ?? 0.2
    this.showComponents = options.showComponents ?? false
    
    this.componentColors = {
      x: this.parseColor(options.componentColors?.x ?? '#ff6b6b'),
      y: this.parseColor(options.componentColors?.y ?? '#51cf66'),
      z: this.parseColor(options.componentColors?.z ?? '#339af0')
    }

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
    // Override for custom update logic
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.save()
    
    // Apply world transform (including coordinate system)
    const worldTransform = this.getWorldTransform()
    const scale = CoordinateSystemUtils.getEffectiveScale2D(this)
    CoordinateSystemUtils.applyTransformToContextWithScale2D(ctx, worldTransform, scale)

    // Draw vector components if enabled
    if (this.showComponents) {
      this.drawComponents(ctx)
    }

    // Draw main vector
    this.drawVector(ctx)

    ctx.restore()
  }

  private drawVector(ctx: CanvasRenderingContext2D): void {
    ctx.strokeStyle = `rgba(${Math.round(this.color.r * 255)}, ${Math.round(this.color.g * 255)}, ${Math.round(this.color.b * 255)}, ${this.color.a})`
    ctx.lineWidth = this.strokeWidth
    ctx.lineCap = 'round'

    // Project 3D points to 2D
    const start2D = this.project3Dto2D(this.start)
    const end2D = this.project3Dto2D(this.end)

    // Draw vector line
    ctx.beginPath()
    ctx.moveTo(start2D.x, start2D.y)
    ctx.lineTo(end2D.x, end2D.y)
    ctx.stroke()

    // Draw arrow head
    this.drawArrowHead3D(ctx, this.end, this.getDirection())
  }

  private drawComponents(ctx: CanvasRenderingContext2D): void {
    const dx = this.end.x - this.start.x
    const dy = this.end.y - this.start.y
    const dz = this.end.z - this.start.z

    ctx.lineWidth = Math.max(1, this.strokeWidth - 1)
    ctx.setLineDash([5, 5]) // Dashed lines for components

    // X component (red)
    if (Math.abs(dx) > 0.01) {
      ctx.strokeStyle = `rgba(${Math.round(this.componentColors.x.r * 255)}, ${Math.round(this.componentColors.x.g * 255)}, ${Math.round(this.componentColors.x.b * 255)}, 0.7)`
      this.drawLine3D(ctx, this.start, { x: this.start.x + dx, y: this.start.y, z: this.start.z })
    }

    // Y component (green)
    if (Math.abs(dy) > 0.01) {
      ctx.strokeStyle = `rgba(${Math.round(this.componentColors.y.r * 255)}, ${Math.round(this.componentColors.y.g * 255)}, ${Math.round(this.componentColors.y.b * 255)}, 0.7)`
      this.drawLine3D(ctx, { x: this.start.x + dx, y: this.start.y, z: this.start.z }, { x: this.start.x + dx, y: this.start.y + dy, z: this.start.z })
    }

    // Z component (blue)
    if (Math.abs(dz) > 0.01) {
      ctx.strokeStyle = `rgba(${Math.round(this.componentColors.z.r * 255)}, ${Math.round(this.componentColors.z.g * 255)}, ${Math.round(this.componentColors.z.b * 255)}, 0.7)`
      this.drawLine3D(ctx, { x: this.start.x + dx, y: this.start.y + dy, z: this.start.z }, { x: this.start.x + dx, y: this.start.y + dy, z: this.start.z + dz })
    }

    ctx.setLineDash([]) // Reset dash pattern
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
      x: position.x + direction.x * this.arrowSize,
      y: position.y + direction.y * this.arrowSize,
      z: position.z + direction.z * this.arrowSize
    })
    
    const angle = Math.atan2(dirEnd.y - pos2D.y, dirEnd.x - pos2D.x)
    const size = 10
    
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

  getBounds(): { min: Point2D; max: Point2D } {
    const start2D = this.project3Dto2D(this.start)
    const end2D = this.project3Dto2D(this.end)
    
    return {
      min: { 
        x: Math.min(start2D.x, end2D.x) * this.transform.scale.x + this.transform.translate.x,
        y: Math.min(start2D.y, end2D.y) * this.transform.scale.y + this.transform.translate.y
      },
      max: { 
        x: Math.max(start2D.x, end2D.x) * this.transform.scale.x + this.transform.translate.x,
        y: Math.max(start2D.y, end2D.y) * this.transform.scale.y + this.transform.translate.y
      }
    }
  }

  // Vector math methods
  getDirection(): Point3D {
    const dx = this.end.x - this.start.x
    const dy = this.end.y - this.start.y
    const dz = this.end.z - this.start.z
    const magnitude = this.getMagnitude()
    
    if (magnitude === 0) return { x: 0, y: 0, z: 0 }
    
    return {
      x: dx / magnitude,
      y: dy / magnitude,
      z: dz / magnitude
    }
  }

  getMagnitude(): number {
    const dx = this.end.x - this.start.x
    const dy = this.end.y - this.start.y
    const dz = this.end.z - this.start.z
    return Math.sqrt(dx * dx + dy * dy + dz * dz)
  }

  getComponents(): Point3D {
    return {
      x: this.end.x - this.start.x,
      y: this.end.y - this.start.y,
      z: this.end.z - this.start.z
    }
  }

  // Vector operations
  normalize(): this {
    const magnitude = this.getMagnitude()
    if (magnitude === 0) return this
    
    const dx = this.end.x - this.start.x
    const dy = this.end.y - this.start.y
    const dz = this.end.z - this.start.z
    
    this.end = {
      x: this.start.x + dx / magnitude,
      y: this.start.y + dy / magnitude,
      z: this.start.z + dz / magnitude
    }
    
    return this
  }

  scaleVector(factor: number): this {
    const components = this.getComponents()
    this.end = {
      x: this.start.x + components.x * factor,
      y: this.start.y + components.y * factor,
      z: this.start.z + components.z * factor
    }
    return this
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

  // Vector-specific methods
  setPoints(start: Point3D, end: Point3D): this {
    this.start = { ...start }
    this.end = { ...end }
    return this
  }

  setStart(point: Point3D): this {
    this.start = { ...point }
    return this
  }

  setEnd(point: Point3D): this {
    this.end = { ...point }
    return this
  }

  setFromComponents(x: number, y: number, z: number, start: Point3D = { x: 0, y: 0, z: 0 }): this {
    this.start = { ...start }
    this.end = {
      x: start.x + x,
      y: start.y + y,
      z: start.z + z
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
    move_to: (point: Point2D, options?: any) => Vector3D
    scale: (factor: number, options?: any) => Vector3D
    rotate: (angle: number, options?: any) => Vector3D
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