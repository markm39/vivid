import type { Animation, VividObject, AnimationOptions, EasingFunction } from '../types.js'
import { generateId, ease } from '../utils.js'

export class FadeIn implements Animation {
  id: string
  target: VividObject
  duration: number
  easing: EasingFunction
  progress: number = 0
  completed: boolean = false
  
  private originalVisible: boolean
  private startOpacity: number = 0
  private endOpacity: number = 1

  constructor(target: VividObject, options: AnimationOptions = {}) {
    this.id = generateId()
    this.target = target
    this.duration = options.duration ?? 1
    this.easing = options.easing ?? ease.easeInOut
    
    // Store original visibility state
    this.originalVisible = target.visible
    
    // Start with object visible but transparent
    target.visible = true
    
    // Store original opacity if the object has color property
    if ('color' in target && typeof target.color === 'object' && 'a' in target.color) {
      this.endOpacity = (target.color as any).a
      ;(target.color as any).a = this.startOpacity
    }
  }

  update(deltaTime: number): void {
    if (this.completed) return

    this.progress += deltaTime / this.duration
    
    if (this.progress >= 1) {
      this.progress = 1
      this.completed = true
    }
    
    this.apply()
  }

  apply(): void {
    const t = this.easing(this.progress)
    
    // Make sure object is visible
    this.target.visible = true
    
    // Interpolate opacity
    const currentOpacity = this.startOpacity + (this.endOpacity - this.startOpacity) * t
    
    // Apply opacity to object if it has color property
    if ('color' in this.target && typeof this.target.color === 'object' && 'a' in this.target.color) {
      ;(this.target.color as any).a = currentOpacity
    }
    
    // Also apply to fillOpacity for shapes that have it
    if ('fillOpacity' in this.target) {
      ;(this.target as any).fillOpacity = currentOpacity
    }
    
    if (this.completed) {
      // Ensure final state is correct
      this.target.visible = this.originalVisible
      if ('color' in this.target && typeof this.target.color === 'object' && 'a' in this.target.color) {
        ;(this.target.color as any).a = this.endOpacity
      }
      if ('fillOpacity' in this.target) {
        ;(this.target as any).fillOpacity = this.endOpacity
      }
    }
  }
}