import type { Animation } from './types.js'

export class Timeline {
  private animations: Set<Animation> = new Set()
  private time: number = 0

  add(...animations: Animation[]) {
    animations.forEach(anim => this.animations.add(anim))
  }

  remove(animation: Animation) {
    this.animations.delete(animation)
  }

  clear() {
    this.animations.clear()
    this.time = 0
  }

  update(deltaTime: number) {
    this.time += deltaTime

    // Update all active animations
    const completed: Animation[] = []
    
    this.animations.forEach(animation => {
      if (!animation.completed) {
        animation.update(deltaTime)
        animation.apply()
        
        if (animation.completed) {
          completed.push(animation)
        }
      }
    })

    // Remove completed animations
    completed.forEach(anim => this.animations.delete(anim))
  }

  hasActiveAnimations(): boolean {
    return Array.from(this.animations).some(anim => !anim.completed)
  }

  getTime(): number {
    return this.time
  }

  setTime(time: number) {
    this.time = time
    // TODO: Implement scrubbing by recalculating animation states
  }
}