import type { VividObject, Animation, AnimationOptions } from '../types.js'
import { generateId } from '../utils.js'

export interface ScaleOptions extends AnimationOptions {
  scaleType?: 'uniform' | 'stretch-x' | 'stretch-y' | 'elastic' | 'bounce'
  scaleFactor?: number
  anchorPoint?: 'center' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
}

export class ExpandFromCenter implements Animation {
  id: string
  duration: number
  completed: boolean = false
  
  private target: VividObject
  private startTime: number = 0
  private options: ScaleOptions
  private initialScale: { x: number; y: number } = { x: 1, y: 1 }
  private targetScale: { x: number; y: number } = { x: 1, y: 1 }

  constructor(target: VividObject, options: ScaleOptions = {}) {
    this.id = generateId()
    this.target = target
    this.duration = options.duration ?? 0.8
    this.options = {
      scaleType: 'elastic',
      scaleFactor: 1,
      anchorPoint: 'center',
      ...options
    }
  }

  start(): void {
    this.startTime = Date.now()
    this.completed = false
    
    this.initialScale = { ...this.target.transform.scale }
    
    // Calculate target scale based on type
    switch (this.options.scaleType) {
      case 'stretch-x':
        this.targetScale = {
          x: this.initialScale.x * (this.options.scaleFactor || 1),
          y: this.initialScale.y
        }
        break
      case 'stretch-y':
        this.targetScale = {
          x: this.initialScale.x,
          y: this.initialScale.y * (this.options.scaleFactor || 1)
        }
        break
      case 'uniform':
      case 'elastic':
      case 'bounce':
      default:
        this.targetScale = {
          x: this.initialScale.x * (this.options.scaleFactor || 1),
          y: this.initialScale.y * (this.options.scaleFactor || 1)
        }
        break
    }
    
    // Start from zero scale
    this.target.transform.scale.x = 0
    this.target.transform.scale.y = 0
    this.target.visible = true
  }

  update(deltaTime: number): void {
    if (this.completed) return

    const elapsed = (Date.now() - this.startTime) / 1000
    const progress = Math.min(elapsed / this.duration, 1)
    
    let easedProgress: number
    
    switch (this.options.scaleType) {
      case 'elastic':
        // Elastic ease-out
        easedProgress = progress === 1 ? 1 : 
          1 - Math.pow(2, -10 * progress) * Math.sin((progress * 10 - 0.75) * (2 * Math.PI) / 3)
        break
      case 'bounce':
        // Bounce ease-out
        if (progress < 1 / 2.75) {
          easedProgress = 7.5625 * progress * progress
        } else if (progress < 2 / 2.75) {
          const adjustedProgress = progress - 1.5 / 2.75
          easedProgress = 7.5625 * adjustedProgress * adjustedProgress + 0.75
        } else if (progress < 2.5 / 2.75) {
          const adjustedProgress = progress - 2.25 / 2.75
          easedProgress = 7.5625 * adjustedProgress * adjustedProgress + 0.9375
        } else {
          const adjustedProgress = progress - 2.625 / 2.75
          easedProgress = 7.5625 * adjustedProgress * adjustedProgress + 0.984375
        }
        break
      default:
        // Smooth ease-out
        easedProgress = 1 - Math.pow(1 - progress, 3)
        break
    }

    this.target.transform.scale.x = this.targetScale.x * easedProgress
    this.target.transform.scale.y = this.targetScale.y * easedProgress

    if (progress >= 1) {
      this.target.transform.scale = { ...this.targetScale }
      this.completed = true
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    // ExpandFromCenter animation doesn't render directly
  }

  reset(): void {
    this.completed = false
    this.startTime = 0
    this.target.transform.scale = { ...this.initialScale }
    this.target.visible = false
  }
}

export class ShrinkToCenter implements Animation {
  id: string
  duration: number
  completed: boolean = false
  
  private target: VividObject
  private startTime: number = 0
  private options: ScaleOptions
  private initialScale: { x: number; y: number } = { x: 1, y: 1 }

  constructor(target: VividObject, options: ScaleOptions = {}) {
    this.id = generateId()
    this.target = target
    this.duration = options.duration ?? 0.6
    this.options = {
      scaleType: 'uniform',
      ...options
    }
  }

  start(): void {
    this.startTime = Date.now()
    this.completed = false
    this.initialScale = { ...this.target.transform.scale }
  }

  update(deltaTime: number): void {
    if (this.completed) return

    const elapsed = (Date.now() - this.startTime) / 1000
    const progress = Math.min(elapsed / this.duration, 1)
    
    // Ease-in animation
    const easedProgress = progress * progress * progress
    const scale = 1 - easedProgress

    this.target.transform.scale.x = this.initialScale.x * scale
    this.target.transform.scale.y = this.initialScale.y * scale

    if (progress >= 1) {
      this.target.visible = false
      this.completed = true
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    // ShrinkToCenter animation doesn't render directly
  }

  reset(): void {
    this.completed = false
    this.startTime = 0
    this.target.transform.scale = { ...this.initialScale }
    this.target.visible = true
  }
}