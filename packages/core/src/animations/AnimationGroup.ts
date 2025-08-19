import type { Animation, AnimationOptions } from '../types.js'
import { generateId } from '../utils.js'

export interface AnimationGroupOptions extends AnimationOptions {
  groupType?: 'simultaneous' | 'sequential' | 'staggered'
  staggerDelay?: number
  waitForAll?: boolean
}

export class AnimationGroup implements Animation {
  id: string
  duration: number
  completed: boolean = false
  
  private animations: Animation[]
  private startTime: number = 0
  private options: AnimationGroupOptions
  private animationStartTimes: Map<string, number> = new Map()

  constructor(animations: Animation[], options: AnimationGroupOptions = {}) {
    this.id = generateId()
    this.animations = [...animations]
    this.options = {
      groupType: 'simultaneous',
      staggerDelay: 0.1,
      waitForAll: true,
      ...options
    }
    
    // Calculate total duration based on group type
    this.duration = this.calculateTotalDuration()
  }

  private calculateTotalDuration(): number {
    if (this.animations.length === 0) return 0
    
    switch (this.options.groupType) {
      case 'sequential':
        return this.animations.reduce((total, anim) => total + anim.duration, 0)
      
      case 'staggered':
        const maxDuration = Math.max(...this.animations.map(a => a.duration))
        const totalStagger = (this.animations.length - 1) * (this.options.staggerDelay || 0)
        return maxDuration + totalStagger
      
      case 'simultaneous':
      default:
        return Math.max(...this.animations.map(a => a.duration))
    }
  }

  start(): void {
    this.startTime = Date.now()
    this.completed = false
    this.animationStartTimes.clear()
    
    switch (this.options.groupType) {
      case 'simultaneous':
        // Start all animations immediately
        for (const animation of this.animations) {
          animation.start?.()
          this.animationStartTimes.set(animation.id, this.startTime)
        }
        break
      
      case 'sequential':
        // Start only the first animation
        if (this.animations.length > 0) {
          this.animations[0].start?.()
          this.animationStartTimes.set(this.animations[0].id, this.startTime)
        }
        break
      
      case 'staggered':
        // Don't start any animations yet - they'll be started in update()
        break
    }
  }

  update(deltaTime: number): void {
    if (this.completed) return

    const currentTime = Date.now()
    const elapsed = (currentTime - this.startTime) / 1000

    switch (this.options.groupType) {
      case 'simultaneous':
        this.updateSimultaneous(deltaTime)
        break
      
      case 'sequential':
        this.updateSequential(deltaTime, elapsed)
        break
      
      case 'staggered':
        this.updateStaggered(deltaTime, elapsed)
        break
    }

    // Check if all animations are complete
    this.checkCompletion()
  }

  private updateSimultaneous(deltaTime: number): void {
    for (const animation of this.animations) {
      if (!animation.completed) {
        animation.update(deltaTime)
      }
    }
  }

  private updateSequential(deltaTime: number, elapsed: number): void {
    let cumulativeDuration = 0
    
    for (let i = 0; i < this.animations.length; i++) {
      const animation = this.animations[i]
      const animationStartTime = cumulativeDuration
      const animationEndTime = animationStartTime + animation.duration
      
      if (elapsed >= animationStartTime && elapsed < animationEndTime) {
        // This animation should be running
        if (!this.animationStartTimes.has(animation.id)) {
          animation.start?.()
          this.animationStartTimes.set(animation.id, Date.now())
        }
        animation.update(deltaTime)
      } else if (elapsed >= animationEndTime && !animation.completed) {
        // Force completion
        animation.completed = true
      }
      
      cumulativeDuration += animation.duration
    }
  }

  private updateStaggered(deltaTime: number, elapsed: number): void {
    for (let i = 0; i < this.animations.length; i++) {
      const animation = this.animations[i]
      const staggerDelay = i * (this.options.staggerDelay || 0)
      
      if (elapsed >= staggerDelay) {
        if (!this.animationStartTimes.has(animation.id)) {
          animation.start?.()
          this.animationStartTimes.set(animation.id, Date.now())
        }
        animation.update(deltaTime)
      }
    }
  }

  private checkCompletion(): void {
    if (this.options.waitForAll) {
      // Wait for all animations to complete
      this.completed = this.animations.every(anim => anim.completed)
    } else {
      // Complete when any animation completes
      this.completed = this.animations.some(anim => anim.completed)
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    // Render all animations that need custom rendering
    for (const animation of this.animations) {
      if ('render' in animation && typeof animation.render === 'function') {
        animation.render(ctx)
      }
    }
  }

  reset(): void {
    this.completed = false
    this.startTime = 0
    this.animationStartTimes.clear()
    
    for (const animation of this.animations) {
      animation.reset?.()
    }
  }

  // Add animation to the group
  add(animation: Animation): void {
    this.animations.push(animation)
    this.duration = this.calculateTotalDuration()
  }

  // Remove animation from the group
  remove(animation: Animation): void {
    const index = this.animations.indexOf(animation)
    if (index > -1) {
      this.animations.splice(index, 1)
      this.duration = this.calculateTotalDuration()
    }
  }

  // Get all animations in the group
  getAnimations(): Animation[] {
    return [...this.animations]
  }
}

export class Sequence implements Animation {
  id: string
  duration: number
  completed: boolean = false
  
  private animationGroup: AnimationGroup

  constructor(animations: Animation[], options: Omit<AnimationGroupOptions, 'groupType'> = {}) {
    this.id = generateId()
    this.animationGroup = new AnimationGroup(animations, {
      ...options,
      groupType: 'sequential'
    })
    this.duration = this.animationGroup.duration
  }

  start(): void {
    this.animationGroup.start()
  }

  update(deltaTime: number): void {
    this.animationGroup.update(deltaTime)
    this.completed = this.animationGroup.completed
  }

  render(ctx: CanvasRenderingContext2D): void {
    this.animationGroup.render(ctx)
  }

  reset(): void {
    this.animationGroup.reset()
    this.completed = false
  }
}

export class Parallel implements Animation {
  id: string
  duration: number
  completed: boolean = false
  
  private animationGroup: AnimationGroup

  constructor(animations: Animation[], options: Omit<AnimationGroupOptions, 'groupType'> = {}) {
    this.id = generateId()
    this.animationGroup = new AnimationGroup(animations, {
      ...options,
      groupType: 'simultaneous'
    })
    this.duration = this.animationGroup.duration
  }

  start(): void {
    this.animationGroup.start()
  }

  update(deltaTime: number): void {
    this.animationGroup.update(deltaTime)
    this.completed = this.animationGroup.completed
  }

  render(ctx: CanvasRenderingContext2D): void {
    this.animationGroup.render(ctx)
  }

  reset(): void {
    this.animationGroup.reset()
    this.completed = false
  }
}