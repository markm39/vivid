import type { VividObject } from './types.js'
import { generateId } from './utils.js'

export type UpdaterFunction = (deltaTime: number) => void
export type UpdaterCondition = () => boolean

export interface UpdaterOptions {
  condition?: UpdaterCondition
  executeOnce?: boolean
  priority?: number
}

export class Updater {
  id: string
  private updateFn: UpdaterFunction
  private condition: UpdaterCondition | null
  private executeOnce: boolean
  public priority: number
  private hasExecuted: boolean = false
  public active: boolean = true

  constructor(updateFn: UpdaterFunction, options: UpdaterOptions = {}) {
    this.id = generateId()
    this.updateFn = updateFn
    this.condition = options.condition || null
    this.executeOnce = options.executeOnce || false
    this.priority = options.priority || 0
  }

  shouldExecute(): boolean {
    if (!this.active) return false
    if (this.executeOnce && this.hasExecuted) return false
    if (this.condition && !this.condition()) return false
    return true
  }

  execute(deltaTime: number): void {
    if (!this.shouldExecute()) return
    
    this.updateFn(deltaTime)
    this.hasExecuted = true
    
    if (this.executeOnce) {
      this.active = false
    }
  }

  stop(): void {
    this.active = false
  }

  restart(): void {
    this.active = true
    this.hasExecuted = false
  }
}

export class UpdaterManager {
  private updaters: Set<Updater> = new Set()

  add(updateFn: UpdaterFunction, options: UpdaterOptions = {}): Updater {
    const updater = new Updater(updateFn, options)
    this.updaters.add(updater)
    return updater
  }

  remove(updater: Updater): void {
    this.updaters.delete(updater)
  }

  update(deltaTime: number): void {
    // Sort by priority (higher priority first)
    const sortedUpdaters = Array.from(this.updaters).sort((a, b) => b.priority - a.priority)
    
    for (const updater of sortedUpdaters) {
      updater.execute(deltaTime)
      
      // Remove inactive updaters
      if (!updater.active) {
        this.updaters.delete(updater)
      }
    }
  }

  clear(): void {
    this.updaters.clear()
  }

  getActiveCount(): number {
    return Array.from(this.updaters).filter(u => u.active).length
  }
}

// Utility functions for common updater patterns
export class UpdaterUtils {
  static trackValue<T extends VividObject>(
    target: T, 
    getValue: () => any, 
    onUpdate: (target: T, value: any) => void
  ): UpdaterFunction {
    let lastValue = getValue()
    
    return (deltaTime: number) => {
      const currentValue = getValue()
      if (currentValue !== lastValue) {
        onUpdate(target, currentValue)
        lastValue = currentValue
      }
    }
  }

  static interpolateToTarget<T extends VividObject>(
    target: T,
    getTargetValue: () => any,
    setValue: (target: T, value: any) => void,
    speed: number = 5
  ): UpdaterFunction {
    return (deltaTime: number) => {
      const targetValue = getTargetValue()
      const currentValue = target // This would need to be more specific based on what property we're interpolating
      
      // Simple linear interpolation - would need to be customized for different value types
      // This is a template that needs to be specialized for specific use cases
    }
  }

  static createPeriodicUpdate(
    updateFn: UpdaterFunction,
    interval: number
  ): UpdaterFunction {
    let lastUpdate = 0
    
    return (deltaTime: number) => {
      lastUpdate += deltaTime
      if (lastUpdate >= interval) {
        updateFn(deltaTime)
        lastUpdate = 0
      }
    }
  }

  static createDelayedUpdate(
    updateFn: UpdaterFunction,
    delay: number
  ): UpdaterFunction {
    let timeElapsed = 0
    let hasStarted = false
    
    return (deltaTime: number) => {
      timeElapsed += deltaTime
      if (timeElapsed >= delay && !hasStarted) {
        hasStarted = true
        updateFn(deltaTime)
      } else if (hasStarted) {
        updateFn(deltaTime)
      }
    }
  }
}

// Add updater functionality to objects
export function addUpdaterToObject<T extends VividObject>(
  target: T,
  updateFn: UpdaterFunction,
  options: UpdaterOptions = {}
): Updater {
  // This would integrate with the Scene's updater system
  // For now, it's a placeholder that would need Scene integration
  return new Updater(updateFn, options)
}