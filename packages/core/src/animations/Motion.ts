import type { VividObject, Animation, AnimationOptions, Point2D } from '../types.js'
import { generateId, lerp, lerpPoint } from '../utils.js'

export interface MotionOptions extends AnimationOptions {
  motionType?: 'linear' | 'circular' | 'spiral' | 'wave'
  rotationDirection?: 'clockwise' | 'counterclockwise'
  pathSmoothing?: number
}

export class Spin implements Animation {
  id: string
  duration: number
  completed: boolean = false
  
  private target: VividObject
  private startTime: number = 0
  private options: MotionOptions
  private initialRotation: number = 0
  private totalRotation: number

  constructor(target: VividObject, rotations: number = 1, options: MotionOptions = {}) {
    this.id = generateId()
    this.target = target
    this.duration = options.duration ?? 1
    this.totalRotation = rotations * 2 * Math.PI
    this.options = {
      rotationDirection: 'counterclockwise',
      ...options
    }
    
    if (this.options.rotationDirection === 'clockwise') {
      this.totalRotation *= -1
    }
  }

  start(): void {
    this.startTime = Date.now()
    this.completed = false
    this.initialRotation = this.target.transform.rotate
  }

  update(deltaTime: number): void {
    if (this.completed) return

    const elapsed = (Date.now() - this.startTime) / 1000
    const progress = Math.min(elapsed / this.duration, 1)
    
    // Smooth ease-in-out
    const easedProgress = progress < 0.5 
      ? 2 * progress * progress 
      : 1 - Math.pow(-2 * progress + 2, 2) / 2

    this.target.transform.rotate = this.initialRotation + this.totalRotation * easedProgress

    if (progress >= 1) {
      this.completed = true
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    // Spin animation doesn't render directly
  }

  reset(): void {
    this.completed = false
    this.startTime = 0
    this.target.transform.rotate = this.initialRotation
  }
}

export class Orbit implements Animation {
  id: string
  duration: number
  completed: boolean = false
  
  private target: VividObject
  private startTime: number = 0
  private center: Point2D
  private radius: number
  private rotations: number
  private options: MotionOptions
  private initialPosition: Point2D = { x: 0, y: 0 }

  constructor(target: VividObject, center: Point2D, radius: number, rotations: number = 1, options: MotionOptions = {}) {
    this.id = generateId()
    this.target = target
    this.center = center
    this.radius = radius
    this.rotations = rotations
    this.duration = options.duration ?? 2
    this.options = {
      rotationDirection: 'counterclockwise',
      ...options
    }
  }

  start(): void {
    this.startTime = Date.now()
    this.completed = false
    this.initialPosition = { ...this.target.transform.translate }
  }

  update(deltaTime: number): void {
    if (this.completed) return

    const elapsed = (Date.now() - this.startTime) / 1000
    const progress = Math.min(elapsed / this.duration, 1)
    
    // Calculate angle
    const totalAngle = this.rotations * 2 * Math.PI
    const currentAngle = totalAngle * progress
    
    // Apply rotation direction
    const angle = this.options.rotationDirection === 'clockwise' ? -currentAngle : currentAngle
    
    // Calculate position on orbit
    this.target.transform.translate.x = this.center.x + Math.cos(angle) * this.radius
    this.target.transform.translate.y = this.center.y + Math.sin(angle) * this.radius

    if (progress >= 1) {
      this.completed = true
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    // Orbit animation doesn't render directly
  }

  reset(): void {
    this.completed = false
    this.startTime = 0
    this.target.transform.translate = { ...this.initialPosition }
  }
}

export class FollowPath implements Animation {
  id: string
  duration: number
  completed: boolean = false
  
  private target: VividObject
  private startTime: number = 0
  private path: Point2D[]
  private options: MotionOptions

  constructor(target: VividObject, path: Point2D[], options: MotionOptions = {}) {
    this.id = generateId()
    this.target = target
    this.path = [...path]
    this.duration = options.duration ?? 2
    this.options = {
      pathSmoothing: 0.5,
      ...options
    }
  }

  start(): void {
    this.startTime = Date.now()
    this.completed = false
    
    if (this.path.length > 0) {
      this.target.transform.translate = { ...this.path[0] }
    }
  }

  update(deltaTime: number): void {
    if (this.completed || this.path.length < 2) return

    const elapsed = (Date.now() - this.startTime) / 1000
    const progress = Math.min(elapsed / this.duration, 1)
    
    // Calculate position along path
    const totalSegments = this.path.length - 1
    const segmentProgress = progress * totalSegments
    const currentSegment = Math.floor(segmentProgress)
    const segmentT = segmentProgress - currentSegment
    
    if (currentSegment >= totalSegments) {
      this.target.transform.translate = { ...this.path[this.path.length - 1] }
      this.completed = true
      return
    }
    
    const startPoint = this.path[currentSegment]
    const endPoint = this.path[currentSegment + 1]
    
    // Apply smoothing if enabled
    let t = segmentT
    if (this.options.pathSmoothing && this.options.pathSmoothing > 0) {
      // Smooth step function
      t = t * t * (3 - 2 * t)
    }
    
    this.target.transform.translate = lerpPoint(startPoint, endPoint, t)

    if (progress >= 1) {
      this.completed = true
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    // FollowPath animation doesn't render directly
  }

  reset(): void {
    this.completed = false
    this.startTime = 0
    
    if (this.path.length > 0) {
      this.target.transform.translate = { ...this.path[0] }
    }
  }
}

export class Wave implements Animation {
  id: string
  duration: number
  completed: boolean = false
  
  private target: VividObject
  private startTime: number = 0
  private amplitude: number
  private frequency: number
  private direction: 'horizontal' | 'vertical'
  private initialPosition: Point2D = { x: 0, y: 0 }

  constructor(target: VividObject, amplitude: number = 1, frequency: number = 2, direction: 'horizontal' | 'vertical' = 'vertical', options: MotionOptions = {}) {
    this.id = generateId()
    this.target = target
    this.amplitude = amplitude
    this.frequency = frequency
    this.direction = direction
    this.duration = options.duration ?? 3
  }

  start(): void {
    this.startTime = Date.now()
    this.completed = false
    this.initialPosition = { ...this.target.transform.translate }
  }

  update(deltaTime: number): void {
    if (this.completed) return

    const elapsed = (Date.now() - this.startTime) / 1000
    const progress = Math.min(elapsed / this.duration, 1)
    
    // Calculate wave offset
    const waveValue = Math.sin(progress * this.frequency * 2 * Math.PI) * this.amplitude
    
    if (this.direction === 'horizontal') {
      this.target.transform.translate.x = this.initialPosition.x + waveValue
      this.target.transform.translate.y = this.initialPosition.y
    } else {
      this.target.transform.translate.x = this.initialPosition.x
      this.target.transform.translate.y = this.initialPosition.y + waveValue
    }

    if (progress >= 1) {
      this.target.transform.translate = { ...this.initialPosition }
      this.completed = true
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    // Wave animation doesn't render directly
  }

  reset(): void {
    this.completed = false
    this.startTime = 0
    this.target.transform.translate = { ...this.initialPosition }
  }
}