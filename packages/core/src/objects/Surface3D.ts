import type { VividObject, Point2D, Point3D, Color, Transform2D, Camera3D, Scale2D } from '../types.js'
import { generateId } from '../utils.js'
import { CoordinateSystemUtils } from '../CoordinateSystem.js'

export type Function3D = (x: number, y: number) => number

export interface Surface3DOptions {
  xMin?: number
  xMax?: number
  yMin?: number
  yMax?: number
  resolution?: number
  color?: Color | string
  wireframe?: boolean
  strokeWidth?: number
  fillOpacity?: number
  showMesh?: boolean
}

export class Surface3D implements VividObject {
  id: string
  transform: Transform2D
  color: Color
  visible: boolean = true
  coordinateSystem?: VividObject

  private func: Function3D
  private xMin: number
  private xMax: number
  private yMin: number
  private yMax: number
  private resolution: number
  private wireframe: boolean
  private strokeWidth: number
  private fillOpacity: number
  private showMesh: boolean
  private surfacePoints: Point3D[] = []
  private meshLines: { start: Point3D; end: Point3D }[] = []

  constructor(func: Function3D, options: Surface3DOptions = {}) {
    this.id = generateId()
    this.func = func
    
    this.xMin = options.xMin ?? -2
    this.xMax = options.xMax ?? 2
    this.yMin = options.yMin ?? -2
    this.yMax = options.yMax ?? 2
    this.resolution = options.resolution ?? 20
    this.wireframe = options.wireframe ?? false
    this.strokeWidth = options.strokeWidth ?? 1
    this.fillOpacity = options.fillOpacity ?? 0.7
    this.showMesh = options.showMesh ?? true
    
    this.color = this.parseColor(options.color ?? '#3b82f6')
    
    this.transform = {
      translate: { x: 0, y: 0 },
      scale: { x: 1, y: 1 },
      rotate: 0
    }
    
    this.generateSurface()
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

  private generateSurface(): void {
    this.surfacePoints = []
    this.meshLines = []
    
    const stepX = (this.xMax - this.xMin) / this.resolution
    const stepY = (this.yMax - this.yMin) / this.resolution
    
    // Generate grid points
    for (let i = 0; i <= this.resolution; i++) {
      for (let j = 0; j <= this.resolution; j++) {
        const x = this.xMin + i * stepX
        const y = this.yMin + j * stepY
        
        try {
          const z = this.func(x, y)
          if (isFinite(z)) {
            this.surfacePoints.push({ x, y, z })
          }
        } catch (e) {
          // Skip invalid points
        }
      }
    }
    
    // Generate mesh lines for wireframe
    if (this.showMesh) {
      for (let i = 0; i < this.resolution; i++) {
        for (let j = 0; j < this.resolution; j++) {
          const x1 = this.xMin + i * stepX
          const y1 = this.yMin + j * stepY
          const x2 = this.xMin + (i + 1) * stepX
          const y2 = this.yMin + (j + 1) * stepY
          
          try {
            const z1 = this.func(x1, y1)
            const z2_right = this.func(x2, y1)
            const z2_up = this.func(x1, y2)
            
            if (isFinite(z1) && isFinite(z2_right)) {
              this.meshLines.push({
                start: { x: x1, y: y1, z: z1 },
                end: { x: x2, y: y1, z: z2_right }
              })
            }
            
            if (isFinite(z1) && isFinite(z2_up)) {
              this.meshLines.push({
                start: { x: x1, y: y1, z: z1 },
                end: { x: x1, y: y2, z: z2_up }
              })
            }
          } catch (e) {
            // Skip invalid lines
          }
        }
      }
    }
  }

  // 3D Camera position (managed by Scene)
  private cameraPosition: Point3D = { x: 2.5, y: 2.5, z: 3.54 }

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
    // Animation updates could go here
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.save()
    
    // Apply world transform (including coordinate system)
    const worldTransform = this.getWorldTransform()
    const scale = CoordinateSystemUtils.getEffectiveScale2D(this)
    CoordinateSystemUtils.applyTransformToContextWithScale2D(ctx, worldTransform, scale)

    if (this.wireframe || this.showMesh) {
      // Draw wireframe/mesh
      ctx.strokeStyle = `rgba(${Math.round(this.color.r * 255)}, ${Math.round(this.color.g * 255)}, ${Math.round(this.color.b * 255)}, ${this.color.a})`
      ctx.lineWidth = this.strokeWidth
      
      for (const line of this.meshLines) {
        const start2D = this.project3Dto2D(line.start)
        const end2D = this.project3Dto2D(line.end)
        
        ctx.beginPath()
        ctx.moveTo(start2D.x, start2D.y)
        ctx.lineTo(end2D.x, end2D.y)
        ctx.stroke()
      }
    }
    
    if (!this.wireframe) {
      // Draw surface points as dots for solid appearance
      ctx.fillStyle = `rgba(${Math.round(this.color.r * 255)}, ${Math.round(this.color.g * 255)}, ${Math.round(this.color.b * 255)}, ${this.fillOpacity})`
      
      for (const point of this.surfacePoints) {
        const point2D = this.project3Dto2D(point)
        ctx.beginPath()
        ctx.arc(point2D.x, point2D.y, 2, 0, 2 * Math.PI)
        ctx.fill()
      }
    }

    ctx.restore()
  }

  getBounds(): { min: Point2D; max: Point2D } {
    return {
      min: { x: -5, y: -5 },
      max: { x: 5, y: 5 }
    }
  }

  // Update function
  updateFunction(func: Function3D): this {
    this.func = func
    this.generateSurface()
    return this
  }

  // Update domain
  setDomain(xMin: number, xMax: number, yMin: number, yMax: number): this {
    this.xMin = xMin
    this.xMax = xMax
    this.yMin = yMin
    this.yMax = yMax
    this.generateSurface()
    return this
  }

  // Update resolution
  setResolution(resolution: number): this {
    this.resolution = resolution
    this.generateSurface()
    return this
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

  // Coordinate system methods
  setCoordinateSystem(axes: VividObject): this {
    this.coordinateSystem = axes
    return this
  }

  getWorldTransform(): Transform2D {
    return CoordinateSystemUtils.getWorldTransform(this)
  }
}