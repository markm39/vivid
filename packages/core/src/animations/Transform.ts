import type { Animation, VividObject, Point2D, Color } from '../types.js'
import { generateId } from '../utils.js'

export interface TransformOptions {
  duration?: number
  easing?: (t: number) => number
  transformProperties?: {
    position?: boolean
    scale?: boolean
    rotation?: boolean
    color?: boolean
    opacity?: boolean
    points?: boolean // For morphing shape coordinates
  }
}

export class Transform implements Animation {
  id: string
  target: VividObject
  duration: number
  easing: (t: number) => number
  progress: number = 0
  completed: boolean = false
  
  private startTime: number
  
  private sourceObject: VividObject
  private targetState: Partial<VividObject>
  private initialState: {
    transform?: {
      translate: Point2D
      scale: Point2D
      rotate: number
    }
    color?: Color
    opacity?: number
    points?: Point2D[] // For shape morphing
  } = {}
  private transformProperties: {
    position: boolean
    scale: boolean
    rotation: boolean
    color: boolean
    opacity: boolean
    points: boolean
  }

  constructor(
    sourceObject: VividObject,
    targetState: Partial<VividObject> | VividObject,
    options: TransformOptions = {}
  ) {
    this.id = generateId()
    this.target = sourceObject
    this.sourceObject = sourceObject
    this.targetState = targetState
    this.duration = options.duration ?? 1000
    this.startTime = 0
    
    // Default easing function (ease-in-out)
    this.easing = options.easing ?? ((t: number) => {
      return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t
    })
    
    // Default to transforming all properties
    this.transformProperties = {
      position: true,
      scale: true,
      rotation: true,
      color: true,
      opacity: false,
      points: false,
      ...options.transformProperties
    }
  }

  start(): void {
    this.startTime = Date.now()
    this.progress = 0
    this.completed = false
    
    // Store initial state
    if (this.transformProperties.position || this.transformProperties.scale || this.transformProperties.rotation) {
      this.initialState.transform = {
        translate: { ...this.sourceObject.transform.translate },
        scale: { ...this.sourceObject.transform.scale },
        rotate: this.sourceObject.transform.rotate
      }
    }
    
    if (this.transformProperties.color && this.sourceObject.color) {
      this.initialState.color = { ...this.sourceObject.color }
    }
    
    // For shape morphing - store initial points if available
    if (this.transformProperties.points && 'points' in this.sourceObject) {
      this.initialState.points = [...(this.sourceObject as any).points]
    }
  }

  update(deltaTime: number): void {
    if (this.completed) return

    // Update progress based on elapsed time
    this.progress = Math.min(this.progress + (deltaTime / this.duration), 1)
    
    // Apply easing
    const easedProgress = this.easing(this.progress)

    this.apply()

    // Check if animation is complete
    if (this.progress >= 1) {
      this.completed = true
    }
  }

  apply(): void {
    if (!this.initialState.transform) return

    const easedProgress = this.easing(this.progress)

    // Transform position
    if (this.transformProperties.position && this.initialState.transform && this.targetState.transform) {
      const targetTransform = this.targetState.transform
      if (targetTransform.translate) {
        this.sourceObject.transform.translate.x = this.lerp(
          this.initialState.transform.translate.x,
          targetTransform.translate.x,
          easedProgress
        )
        this.sourceObject.transform.translate.y = this.lerp(
          this.initialState.transform.translate.y,
          targetTransform.translate.y,
          easedProgress
        )
      }
    }

    // Transform scale
    if (this.transformProperties.scale && this.initialState.transform && this.targetState.transform) {
      const targetTransform = this.targetState.transform
      if (targetTransform.scale) {
        this.sourceObject.transform.scale.x = this.lerp(
          this.initialState.transform.scale.x,
          targetTransform.scale.x,
          easedProgress
        )
        this.sourceObject.transform.scale.y = this.lerp(
          this.initialState.transform.scale.y,
          targetTransform.scale.y,
          easedProgress
        )
      }
    }

    // Transform rotation
    if (this.transformProperties.rotation && this.initialState.transform && this.targetState.transform) {
      const targetTransform = this.targetState.transform
      if (targetTransform.rotate !== undefined) {
        this.sourceObject.transform.rotate = this.lerp(
          this.initialState.transform.rotate,
          targetTransform.rotate,
          easedProgress
        )
      }
    }

    // Transform color
    if (this.transformProperties.color && this.initialState.color && this.targetState.color) {
      const targetColor = this.targetState.color
      const initialColor = this.initialState.color
      if (targetColor.r !== undefined && initialColor.r !== undefined) {
        this.sourceObject.color.r = this.lerp(
          initialColor.r,
          targetColor.r,
          easedProgress
        )
      }
      if (targetColor.g !== undefined && initialColor.g !== undefined) {
        this.sourceObject.color.g = this.lerp(
          initialColor.g,
          targetColor.g,
          easedProgress
        )
      }
      if (targetColor.b !== undefined && initialColor.b !== undefined) {
        this.sourceObject.color.b = this.lerp(
          initialColor.b,
          targetColor.b,
          easedProgress
        )
      }
      if (targetColor.a !== undefined && initialColor.a !== undefined) {
        this.sourceObject.color.a = this.lerp(
          initialColor.a,
          targetColor.a,
          easedProgress
        )
      }
    }

    // Transform shape points (for morphing)
    if (this.transformProperties.points && this.initialState.points && 'points' in this.targetState) {
      const targetPoints = (this.targetState as any).points as Point2D[]
      
      // Morph each point
      const maxPoints = Math.max(this.initialState.points.length, targetPoints.length)
      const newPoints: Point2D[] = []
      
      for (let i = 0; i < maxPoints; i++) {
        const initialPoint = this.initialState.points[i] || this.initialState.points[this.initialState.points.length - 1]
        const targetPoint = targetPoints[i] || targetPoints[targetPoints.length - 1]
        
        newPoints.push({
          x: this.lerp(initialPoint.x, targetPoint.x, easedProgress),
          y: this.lerp(initialPoint.y, targetPoint.y, easedProgress)
        })
      }
      
      ;(this.sourceObject as any).points = newPoints
    }
  }

  stop(): void {
    this.completed = true
  }

  reset(): void {
    this.progress = 0
    this.completed = false
    this.startTime = 0
  }

  // Linear interpolation helper
  private lerp(start: number, end: number, t: number): number {
    return start + (end - start) * t
  }
}

// Preset easing functions
export const EasingFunctions = {
  linear: (t: number) => t,
  easeInQuad: (t: number) => t * t,
  easeOutQuad: (t: number) => t * (2 - t),
  easeInOutQuad: (t: number) => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
  easeInCubic: (t: number) => t * t * t,
  easeOutCubic: (t: number) => (--t) * t * t + 1,
  easeInOutCubic: (t: number) => t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1,
  easeInBounce: (t: number) => 1 - EasingFunctions.easeOutBounce(1 - t),
  easeOutBounce: (t: number) => {
    if (t < 1 / 2.75) {
      return 7.5625 * t * t
    } else if (t < 2 / 2.75) {
      return 7.5625 * (t -= 1.5 / 2.75) * t + 0.75
    } else if (t < 2.5 / 2.75) {
      return 7.5625 * (t -= 2.25 / 2.75) * t + 0.9375
    } else {
      return 7.5625 * (t -= 2.625 / 2.75) * t + 0.984375
    }
  },
  easeInElastic: (t: number) => {
    if (t === 0) return 0
    if (t === 1) return 1
    const p = 0.3
    const s = p / 4
    return -(Math.pow(2, 10 * (t -= 1)) * Math.sin((t - s) * (2 * Math.PI) / p))
  },
  easeOutElastic: (t: number) => {
    if (t === 0) return 0
    if (t === 1) return 1
    const p = 0.3
    const s = p / 4
    return Math.pow(2, -10 * t) * Math.sin((t - s) * (2 * Math.PI) / p) + 1
  }
}

// Helper function to create Transform animations
export const Transforms = {
  // Move to a new position
  moveTo: (object: VividObject, target: Point2D, options?: TransformOptions) => 
    new Transform(object, { 
      transform: { 
        ...object.transform,
        translate: target 
      } 
    }, { 
      ...options, 
      transformProperties: { position: true, scale: false, rotation: false, color: false, opacity: false, points: false } 
    }),
  
  // Scale to new size
  scaleTo: (object: VividObject, scale: Point2D | number, options?: TransformOptions) => {
    const scalePoint = typeof scale === 'number' ? { x: scale, y: scale } : scale
    return new Transform(object, { 
      transform: { 
        ...object.transform,
        scale: scalePoint 
      } 
    }, { 
      ...options, 
      transformProperties: { position: false, scale: true, rotation: false, color: false, opacity: false, points: false } 
    })
  },
  
  // Rotate to new angle
  rotateTo: (object: VividObject, angle: number, options?: TransformOptions) => 
    new Transform(object, { 
      transform: { 
        ...object.transform,
        rotate: angle 
      } 
    }, { 
      ...options, 
      transformProperties: { position: false, scale: false, rotation: true, color: false, opacity: false, points: false } 
    }),
  
  // Change color
  colorTo: (object: VividObject, color: Color, options?: TransformOptions) => 
    new Transform(object, { color }, { 
      ...options, 
      transformProperties: { position: false, scale: false, rotation: false, color: true, opacity: false, points: false } 
    }),
  
  // Morph shape points (for custom shapes)
  morphTo: (object: VividObject, targetPoints: Point2D[], options?: TransformOptions) => 
    new Transform(object, { points: targetPoints } as any, { 
      ...options, 
      transformProperties: { position: false, scale: false, rotation: false, color: false, opacity: false, points: true } 
    })
}