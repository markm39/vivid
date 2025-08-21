import type { VividObject, Point2D, Transform2D } from '../types.js'
import { generateId } from '../utils.js'
import { CoordinateSystemUtils } from '../CoordinateSystem.js'

export class NumericValue implements VividObject {
  id: string
  transform: Transform2D
  visible: boolean = false // NumericValue is not visible by default
  coordinateSystem?: VividObject
  
  private _value: number
  private _startValue: number

  constructor(startValue: number = 0) {
    this.id = generateId()
    this._value = startValue
    this._startValue = startValue
    
    this.transform = {
      translate: { x: 0, y: 0 },
      scale: { x: 1, y: 1 },
      rotate: 0
    }
  }

  // Get the current value
  get(): number {
    return this._value
  }

  // Set the value directly
  set(value: number): this {
    this._value = value
    return this
  }

  // Smoothly transition to a new value
  transitionTo(targetValue: number, duration: number = 1): Promise<void> {
    return new Promise((resolve) => {
      const initialValue = this._value
      const startTime = Date.now()
      
      const animate = () => {
        const elapsed = (Date.now() - startTime) / 1000
        const progress = Math.min(elapsed / duration, 1)
        
        // Smooth interpolation using ease-in-out
        const easedProgress = progress < 0.5 
          ? 2 * progress * progress 
          : 1 - Math.pow(-2 * progress + 2, 2) / 2
        
        this._value = initialValue + (targetValue - initialValue) * easedProgress
        
        if (progress >= 1) {
          this._value = targetValue
          resolve()
        } else {
          requestAnimationFrame(animate)
        }
      }
      
      animate()
    })
  }

  // Reset to starting value
  reset(): this {
    this._value = this._startValue
    return this
  }

  // Update the starting value
  setStart(value: number): this {
    this._startValue = value
    return this
  }

  // Increment by amount
  increment(amount: number): this {
    this._value += amount
    return this
  }

  // Required VividObject methods
  update(deltaTime: number): void {
    // NumericValue updates are handled by animations
  }

  render(ctx: CanvasRenderingContext2D): void {
    // NumericValue is invisible - used for tracking values
  }

  getBounds(): { min: Point2D; max: Point2D } {
    return {
      min: { x: 0, y: 0 },
      max: { x: 0, y: 0 }
    }
  }

  // Standard positioning methods
  moveTo(point: Point2D): this {
    this.transform.translate = { ...point }
    return this
  }

  shift(delta: Point2D): this {
    this.transform.translate.x += delta.x
    this.transform.translate.y += delta.y
    return this
  }

  scale(factor: number): this {
    this.transform.scale.x *= factor
    this.transform.scale.y *= factor
    return this
  }

  rotate(angle: number): this {
    this.transform.rotate += angle
    return this
  }

  get color() {
    return { r: 1, g: 1, b: 1, a: 1 }
  }

  // Coordinate system methods
  setCoordinateSystem(axes: VividObject): this {
    this.coordinateSystem = axes
    return this
  }

  getWorldTransform(): Transform2D {
    return CoordinateSystemUtils.getWorldTransform(this)
  }
}