import type { VividObject, Animation, AnimationOptions } from '../types.js'
import { generateId } from '../utils.js'

export interface AppearOptions extends AnimationOptions {
  direction?: 'inward' | 'outward' | 'up' | 'down' | 'left' | 'right'
  startScale?: number
}

export class Appear implements Animation {
  id: string
  duration: number
  completed: boolean = false
  
  private target: VividObject
  private startTime: number = 0
  private options: AppearOptions
  private initialTransform: any
  private initialOpacity: number = 0
  private hasStarted: boolean = false

  constructor(target: VividObject, options: AppearOptions = {}) {
    this.id = generateId()
    this.target = target
    this.duration = options.duration ?? 0.5
    this.options = {
      direction: 'inward',
      startScale: 0.1,
      ...options
    }
  }

  start(): void {
    if (this.hasStarted) return
    this.hasStarted = true
    this.startTime = Date.now()
    this.completed = false
    
    // Store initial transform
    this.initialTransform = {
      translate: { ...this.target.transform.translate },
      scale: { ...this.target.transform.scale },
      rotate: this.target.transform.rotate
    }
    
    // Set starting state based on direction
    switch (this.options.direction) {
      case 'inward':
        this.target.transform.scale.x = this.options.startScale!
        this.target.transform.scale.y = this.options.startScale!
        break
      case 'outward':
        this.target.transform.scale.x = 2
        this.target.transform.scale.y = 2
        break
      case 'up':
        this.target.transform.translate.y -= 2
        break
      case 'down':
        this.target.transform.translate.y += 2
        break
      case 'left':
        this.target.transform.translate.x -= 2
        break
      case 'right':
        this.target.transform.translate.x += 2
        break
    }
    
    // Store initial opacity if object has color
    if ('color' in this.target && this.target.color) {
      this.initialOpacity = (this.target.color as any).a || 1
      ;(this.target.color as any).a = 0
    }
    
    this.target.visible = true
  }

  update(deltaTime: number): void {
    if (this.completed) return
    if (!this.hasStarted) {
      this.start()
    }

    const elapsed = (Date.now() - this.startTime) / 1000
    const progress = Math.min(elapsed / this.duration, 1)
    
    // Ease-out animation
    const easedProgress = 1 - Math.pow(1 - progress, 3)

    // Animate based on direction
    switch (this.options.direction) {
      case 'inward':
        this.target.transform.scale.x = this.options.startScale! + 
          (this.initialTransform.scale.x - this.options.startScale!) * easedProgress
        this.target.transform.scale.y = this.options.startScale! + 
          (this.initialTransform.scale.y - this.options.startScale!) * easedProgress
        break
      case 'outward':
        this.target.transform.scale.x = 2 - (2 - this.initialTransform.scale.x) * easedProgress
        this.target.transform.scale.y = 2 - (2 - this.initialTransform.scale.y) * easedProgress
        break
      case 'up':
        this.target.transform.translate.y = (this.initialTransform.translate.y - 2) + 2 * easedProgress
        break
      case 'down':
        this.target.transform.translate.y = (this.initialTransform.translate.y + 2) - 2 * easedProgress
        break
      case 'left':
        this.target.transform.translate.x = (this.initialTransform.translate.x - 2) + 2 * easedProgress
        break
      case 'right':
        this.target.transform.translate.x = (this.initialTransform.translate.x + 2) - 2 * easedProgress
        break
    }
    
    // Animate opacity
    if ('color' in this.target && this.target.color) {
      ;(this.target.color as any).a = this.initialOpacity * easedProgress
    }

    if (progress >= 1) {
      // Restore final state
      this.target.transform = { ...this.initialTransform }
      if ('color' in this.target && this.target.color) {
        ;(this.target.color as any).a = this.initialOpacity
      }
      this.completed = true
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    // Appear animation doesn't render directly
  }

  reset(): void {
    this.completed = false
    this.hasStarted = false
    this.startTime = 0
    this.target.visible = false
    
    if (this.initialTransform) {
      this.target.transform = { ...this.initialTransform }
    }
    
    if ('color' in this.target && this.target.color) {
      ;(this.target.color as any).a = this.initialOpacity
    }
  }
}

export class Disappear implements Animation {
  id: string
  duration: number
  completed: boolean = false
  
  private target: VividObject
  private startTime: number = 0
  private options: AppearOptions
  private initialTransform: any
  private initialOpacity: number = 1
  private hasStarted: boolean = false

  constructor(target: VividObject, options: AppearOptions = {}) {
    this.id = generateId()
    this.target = target
    this.duration = options.duration ?? 0.5
    this.options = {
      direction: 'outward',
      startScale: 0.1,
      ...options
    }
  }

  start(): void {
    if (this.hasStarted) return
    this.hasStarted = true
    this.startTime = Date.now()
    this.completed = false
    
    this.initialTransform = {
      translate: { ...this.target.transform.translate },
      scale: { ...this.target.transform.scale },
      rotate: this.target.transform.rotate
    }
    
    if ('color' in this.target && this.target.color) {
      this.initialOpacity = (this.target.color as any).a || 1
    }
  }

  update(deltaTime: number): void {
    if (this.completed) return
    if (!this.hasStarted) {
      this.start()
    }

    const elapsed = (Date.now() - this.startTime) / 1000
    const progress = Math.min(elapsed / this.duration, 1)
    
    // Ease-in animation
    const easedProgress = progress * progress * progress

    // Animate based on direction (reverse of Appear)
    switch (this.options.direction) {
      case 'inward':
        const targetScale = this.options.startScale!
        this.target.transform.scale.x = this.initialTransform.scale.x - 
          (this.initialTransform.scale.x - targetScale) * easedProgress
        this.target.transform.scale.y = this.initialTransform.scale.y - 
          (this.initialTransform.scale.y - targetScale) * easedProgress
        break
      case 'outward':
        this.target.transform.scale.x = this.initialTransform.scale.x + 
          (2 - this.initialTransform.scale.x) * easedProgress
        this.target.transform.scale.y = this.initialTransform.scale.y + 
          (2 - this.initialTransform.scale.y) * easedProgress
        break
      case 'up':
        this.target.transform.translate.y = this.initialTransform.translate.y - 2 * easedProgress
        break
      case 'down':
        this.target.transform.translate.y = this.initialTransform.translate.y + 2 * easedProgress
        break
      case 'left':
        this.target.transform.translate.x = this.initialTransform.translate.x - 2 * easedProgress
        break
      case 'right':
        this.target.transform.translate.x = this.initialTransform.translate.x + 2 * easedProgress
        break
    }
    
    // Animate opacity
    if ('color' in this.target && this.target.color) {
      ;(this.target.color as any).a = this.initialOpacity * (1 - easedProgress)
    }

    if (progress >= 1) {
      this.target.visible = false
      this.completed = true
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    // Disappear animation doesn't render directly
  }

  reset(): void {
    this.completed = false
    this.hasStarted = false
    this.startTime = 0
    this.target.visible = true
    
    if (this.initialTransform) {
      this.target.transform = { ...this.initialTransform }
    }
    
    if ('color' in this.target && this.target.color) {
      ;(this.target.color as any).a = this.initialOpacity
    }
  }
}