import type { VividObject, Point2D, Point3D, Color, Transform2D, Scale2D } from '../types.js'
import { generateId } from '../utils.js'
import { CoordinateSystemUtils } from '../CoordinateSystem.js'

export type ParametricSurface3DFunction = (u: number, v: number) => Point3D

export interface ParametricSurface3DOptions {
  uMin?: number
  uMax?: number
  vMin?: number
  vMax?: number
  uResolution?: number
  vResolution?: number
  color?: Color | string
  wireframe?: boolean
  strokeWidth?: number
  fillOpacity?: number
  showMesh?: boolean
}

export class ParametricSurface3D implements VividObject {
  id: string
  transform: Transform2D
  color: Color
  visible: boolean = true
  coordinateSystem?: VividObject

  private func: ParametricSurface3DFunction
  private uMin: number
  private uMax: number
  private vMin: number
  private vMax: number
  private uResolution: number
  private vResolution: number
  private wireframe: boolean
  private strokeWidth: number
  private fillOpacity: number
  private showMesh: boolean
  private surfacePoints: Point3D[] = []
  private meshLines: { start: Point3D; end: Point3D }[] = []

  constructor(func: ParametricSurface3DFunction, options: ParametricSurface3DOptions = {}) {
    this.id = generateId()
    this.func = func
    
    this.uMin = options.uMin ?? 0
    this.uMax = options.uMax ?? 2 * Math.PI
    this.vMin = options.vMin ?? 0
    this.vMax = options.vMax ?? 2 * Math.PI
    this.uResolution = options.uResolution ?? 20
    this.vResolution = options.vResolution ?? 20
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
    
    const stepU = (this.uMax - this.uMin) / this.uResolution
    const stepV = (this.vMax - this.vMin) / this.vResolution
    
    // Generate grid points
    for (let i = 0; i <= this.uResolution; i++) {
      for (let j = 0; j <= this.vResolution; j++) {
        const u = this.uMin + i * stepU
        const v = this.vMin + j * stepV
        
        try {
          const point = this.func(u, v)
          if (isFinite(point.x) && isFinite(point.y) && isFinite(point.z)) {
            this.surfacePoints.push(point)
          }
        } catch (e) {
          // Skip invalid points
        }
      }
    }
    
    // Generate mesh lines for wireframe
    if (this.showMesh) {
      // U-direction lines
      for (let j = 0; j <= this.vResolution; j++) {
        for (let i = 0; i < this.uResolution; i++) {
          const u1 = this.uMin + i * stepU
          const u2 = this.uMin + (i + 1) * stepU
          const v = this.vMin + j * stepV
          
          try {
            const point1 = this.func(u1, v)
            const point2 = this.func(u2, v)
            
            if (isFinite(point1.x) && isFinite(point1.y) && isFinite(point1.z) &&
                isFinite(point2.x) && isFinite(point2.y) && isFinite(point2.z)) {
              this.meshLines.push({ start: point1, end: point2 })
            }
          } catch (e) {
            // Skip invalid lines
          }
        }
      }
      
      // V-direction lines
      for (let i = 0; i <= this.uResolution; i++) {
        for (let j = 0; j < this.vResolution; j++) {
          const u = this.uMin + i * stepU
          const v1 = this.vMin + j * stepV
          const v2 = this.vMin + (j + 1) * stepV
          
          try {
            const point1 = this.func(u, v1)
            const point2 = this.func(u, v2)
            
            if (isFinite(point1.x) && isFinite(point1.y) && isFinite(point1.z) &&
                isFinite(point2.x) && isFinite(point2.y) && isFinite(point2.z)) {
              this.meshLines.push({ start: point1, end: point2 })
            }
          } catch (e) {
            // Skip invalid lines
          }
        }
      }
    }
  }

  // 3D Camera position (managed by Scene)
  private cameraPosition: Point3D = { x: 3, y: 3, z: 4 }

  // 3D to 2D projection using isometric projection
  private project3Dto2D(point3D: Point3D): Point2D {
    // Isometric projection with Z pointing up
    const scale = CoordinateSystemUtils.getEffectiveScale2D(this)
    const avgScale = (scale.x + scale.y) / 2
    
    // Rotate the point based on camera position to create a good viewing angle
    const theta = Math.atan2(this.cameraPosition.y, this.cameraPosition.x)
    const phi = Math.atan2(this.cameraPosition.z, Math.sqrt(this.cameraPosition.x * this.cameraPosition.x + this.cameraPosition.y * this.cameraPosition.y))
    
    const cosTheta = Math.cos(theta)
    const sinTheta = Math.sin(theta)
    const cosPhi = Math.cos(phi)
    const sinPhi = Math.sin(phi)
    
    // Apply rotation transformation
    const x1 = point3D.x * cosTheta + point3D.y * sinTheta
    const y1 = -point3D.x * sinTheta + point3D.y * cosTheta
    const z1 = point3D.z
    
    // Tilt to show Z pointing up
    const x2 = x1
    const y2 = y1 * cosPhi + z1 * sinPhi
    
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
    
    // Apply 2D transform
    ctx.translate(this.transform.translate.x * 80, this.transform.translate.y * 80)
    ctx.scale(this.transform.scale.x, this.transform.scale.y)
    ctx.rotate(this.transform.rotate)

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
  updateFunction(func: ParametricSurface3DFunction): this {
    this.func = func
    this.generateSurface()
    return this
  }

  // Update parameters
  setParameterRange(uMin: number, uMax: number, vMin: number, vMax: number): this {
    this.uMin = uMin
    this.uMax = uMax
    this.vMin = vMin
    this.vMax = vMax
    this.generateSurface()
    return this
  }

  // Update resolution
  setResolution(uResolution: number, vResolution: number): this {
    this.uResolution = uResolution
    this.vResolution = vResolution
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