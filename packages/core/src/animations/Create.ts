import type { Animation, VividObject, AnimationOptions, EasingFunction } from '../types.js'
import { generateId, ease } from '../utils.js'

export class Create implements Animation {
  id: string
  target: VividObject
  duration: number
  easing: EasingFunction
  progress: number = 0
  completed: boolean = false
  
  private originalVisible: boolean
  private hasStarted: boolean = false

  constructor(target: VividObject, options: AnimationOptions = {}) {
    
    this.id = generateId()
    this.target = target
    this.duration = options.duration ?? 1
    this.easing = options.easing ?? ease.easeInOut
    
    // Explicitly reset animation state
    this.progress = 0
    this.completed = false
    
    // Store original visibility state
    this.originalVisible = target.visible
    
    // Start with object invisible
    target.visible = false
    
  }

  start(): void {
    if (this.hasStarted) return
    this.hasStarted = true
    this.progress = 0
    this.completed = false
  }

  update(deltaTime: number): void {
    if (this.completed) return
    if (!this.hasStarted) {
      this.start()
    }

    this.progress += deltaTime / this.duration
    
    if (this.progress >= 1) {
      this.progress = 1
      this.completed = true
    }
    
    this.apply()
  }

  apply(): void {
    const t = this.easing(this.progress)
    
    // Make object visible immediately
    this.target.visible = true
    
    if (this.completed) {
      // Ensure final state is correct
      this.target.visible = this.originalVisible
      this.target.transform.scale = { x: 1, y: 1 }
    } else {
      // Apply creation effect (scale from 0 to 1)
      this.target.transform.scale = {
        x: t,
        y: t
      }
    }
  }

  reset(): void {
    this.progress = 0
    this.completed = false
    this.hasStarted = false
    this.target.visible = false
  }
}