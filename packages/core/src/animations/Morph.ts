import type { VividObject, Animation, AnimationOptions } from '../types.js'
import { generateId } from '../utils.js'

export interface MorphOptions extends AnimationOptions {
  preserveColor?: boolean
  morphType?: 'smooth' | 'discrete' | 'elastic'
}

export class Morph implements Animation {
  id: string
  duration: number
  completed: boolean = false
  
  private source: VividObject
  private target: VividObject
  private startTime: number = 0
  private options: MorphOptions
  private initialTransform: any
  private targetTransform: any
  private hasStarted: boolean = false

  constructor(source: VividObject, target: VividObject, options: MorphOptions = {}) {
    this.id = generateId()
    this.source = source
    this.target = target
    this.duration = options.duration ?? 1
    this.options = {
      preserveColor: false,
      morphType: 'smooth',
      ...options
    }
  }

  start(): void {
    if (this.hasStarted) return
    this.hasStarted = true
    this.startTime = Date.now()
    this.completed = false
    
    // Store initial state
    this.initialTransform = {
      translate: { ...this.source.transform.translate },
      scale: { ...this.source.transform.scale },
      rotate: this.source.transform.rotate
    }
    
    // Store target state
    this.targetTransform = {
      translate: { ...this.target.transform.translate },
      scale: { ...this.target.transform.scale },
      rotate: this.target.transform.rotate
    }
  }

  update(deltaTime: number): void {
    if (this.completed) return
    if (!this.hasStarted) {
      this.start()
    }

    const elapsed = (Date.now() - this.startTime) / 1000
    const progress = Math.min(elapsed / this.duration, 1)
    
    // Apply easing based on morph type
    let easedProgress: number
    switch (this.options.morphType) {
      case 'elastic':
        easedProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress) * Math.sin((progress * 10 - 0.75) * (2 * Math.PI) / 3)
        break
      case 'discrete':
        easedProgress = progress < 0.5 ? 0 : 1
        break
      case 'smooth':
      default:
        // Smooth ease-in-out
        easedProgress = progress < 0.5 
          ? 2 * progress * progress 
          : 1 - Math.pow(-2 * progress + 2, 2) / 2
        break
    }

    // Interpolate transform properties
    this.source.transform.translate.x = this.initialTransform.translate.x + 
      (this.targetTransform.translate.x - this.initialTransform.translate.x) * easedProgress
    this.source.transform.translate.y = this.initialTransform.translate.y + 
      (this.targetTransform.translate.y - this.initialTransform.translate.y) * easedProgress
    
    this.source.transform.scale.x = this.initialTransform.scale.x + 
      (this.targetTransform.scale.x - this.initialTransform.scale.x) * easedProgress
    this.source.transform.scale.y = this.initialTransform.scale.y + 
      (this.targetTransform.scale.y - this.initialTransform.scale.y) * easedProgress
    
    this.source.transform.rotate = this.initialTransform.rotate + 
      (this.targetTransform.rotate - this.initialTransform.rotate) * easedProgress

    // Handle color transition if not preserving original
    if (!this.options.preserveColor && 'color' in this.source && 'color' in this.target) {
      const sourceColor = this.source.color as any
      const targetColor = this.target.color as any
      
      if (sourceColor && targetColor) {
        sourceColor.r = sourceColor.r + (targetColor.r - sourceColor.r) * easedProgress
        sourceColor.g = sourceColor.g + (targetColor.g - sourceColor.g) * easedProgress
        sourceColor.b = sourceColor.b + (targetColor.b - sourceColor.b) * easedProgress
        sourceColor.a = sourceColor.a + (targetColor.a - sourceColor.a) * easedProgress
      }
    }

    if (progress >= 1) {
      this.completed = true
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    // Morph animation doesn't render directly
  }

  reset(): void {
    this.completed = false
    this.hasStarted = false
    this.startTime = 0
    
    if (this.initialTransform) {
      this.source.transform.translate = { ...this.initialTransform.translate }
      this.source.transform.scale = { ...this.initialTransform.scale }
      this.source.transform.rotate = this.initialTransform.rotate
    }
  }
}