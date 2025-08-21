import type { VividObject, Animation, AnimationOptions, Point2D, Color } from '../types.js'
import { generateId } from '../utils.js'

export interface HighlightOptions extends AnimationOptions {
  highlightColor?: Color | string
  flashCount?: number
  pulseIntensity?: number
  highlightType?: 'flash' | 'pulse' | 'glow' | 'outline'
}

export class Flash implements Animation {
  id: string
  duration: number
  completed: boolean = false
  
  private target: VividObject
  private startTime: number = 0
  private options: HighlightOptions
  private originalColor: any
  private flashColor: Color

  constructor(target: VividObject, options: HighlightOptions = {}) {
    this.id = generateId()
    this.target = target
    this.duration = options.duration ?? 0.5
    this.options = {
      highlightColor: '#ffff00',
      flashCount: 3,
      pulseIntensity: 0.8,
      highlightType: 'flash',
      ...options
    }
    
    this.flashColor = this.parseColor(this.options.highlightColor!)
  }

  private parseColor(color: Color | string): Color {
    if (typeof color === 'string') {
      const hex = color.replace('#', '')
      return {
        r: parseInt(hex.substr(0, 2), 16) / 255,
        g: parseInt(hex.substr(2, 2), 16) / 255,
        b: parseInt(hex.substr(4, 2), 16) / 255,
        a: 1
      }
    }
    return color
  }

  start(): void {
    this.startTime = Date.now()
    this.completed = false
    
    // Store original color
    if ('color' in this.target && this.target.color) {
      this.originalColor = { ...(this.target.color as any) }
    }
  }

  update(deltaTime: number): void {
    if (this.completed) return

    // Ensure we have original color stored
    if (!this.originalColor && 'color' in this.target && this.target.color) {
      this.originalColor = { ...(this.target.color as any) }
    }
    
    if (!this.originalColor || !('color' in this.target && this.target.color)) {
      this.completed = true
      return
    }

    const elapsed = (Date.now() - this.startTime) / 1000
    const progress = Math.min(elapsed / this.duration, 1)

    const flashProgress = (progress * this.options.flashCount!) % 1
    let intensity: number

    switch (this.options.highlightType) {
      case 'pulse':
        // Smooth pulsing
        intensity = (Math.sin(progress * this.options.flashCount! * 2 * Math.PI) + 1) / 2 * this.options.pulseIntensity!
        break
      case 'glow':
        // Soft glow that fades in and out
        intensity = Math.sin(progress * Math.PI) * this.options.pulseIntensity!
        break
      case 'outline':
        // Quick flashes for outline effect
        intensity = flashProgress < 0.3 ? this.options.pulseIntensity! : 0
        break
      case 'flash':
      default:
        // Sharp on/off flashing
        intensity = flashProgress < 0.5 ? this.options.pulseIntensity! : 0
        break
    }

    // Blend colors
    const targetColor = this.target.color as any
    targetColor.r = this.originalColor.r + (this.flashColor.r - this.originalColor.r) * intensity
    targetColor.g = this.originalColor.g + (this.flashColor.g - this.originalColor.g) * intensity
    targetColor.b = this.originalColor.b + (this.flashColor.b - this.originalColor.b) * intensity

    if (progress >= 1) {
      // Restore original color
      Object.assign(targetColor, this.originalColor)
      this.completed = true
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    // Flash animation doesn't render directly
  }

  reset(): void {
    this.completed = false
    this.startTime = 0
    
    if ('color' in this.target && this.target.color && this.originalColor) {
      Object.assign(this.target.color, this.originalColor)
    }
  }
}

export class Emphasize implements Animation {
  id: string
  duration: number
  completed: boolean = false
  
  private target: VividObject
  private startTime: number = 0
  private options: HighlightOptions
  private initialTransform: any
  private maxScale: number

  constructor(target: VividObject, options: HighlightOptions = {}) {
    this.id = generateId()
    this.target = target
    this.duration = options.duration ?? 1
    this.maxScale = 1.2
    this.options = {
      pulseIntensity: 0.2,
      ...options
    }
  }

  start(): void {
    this.startTime = Date.now()
    this.completed = false
    
    this.initialTransform = {
      translate: { ...this.target.transform.translate },
      scale: { ...this.target.transform.scale },
      rotate: this.target.transform.rotate
    }
  }

  update(deltaTime: number): void {
    if (this.completed) return

    const elapsed = (Date.now() - this.startTime) / 1000
    const progress = Math.min(elapsed / this.duration, 1)
    
    // Create a smooth pulse that grows and shrinks
    const pulseValue = Math.sin(progress * Math.PI)
    const scaleMultiplier = 1 + pulseValue * this.options.pulseIntensity!
    
    this.target.transform.scale.x = this.initialTransform.scale.x * scaleMultiplier
    this.target.transform.scale.y = this.initialTransform.scale.y * scaleMultiplier

    if (progress >= 1) {
      // Restore original transform
      this.target.transform = { ...this.initialTransform }
      this.completed = true
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    // Emphasize animation doesn't render directly
  }

  reset(): void {
    this.completed = false
    this.startTime = 0
    
    if (this.initialTransform) {
      this.target.transform = { ...this.initialTransform }
    }
  }
}

export class Circumscribe implements Animation {
  id: string
  duration: number
  completed: boolean = false
  
  private target: VividObject
  private startTime: number = 0
  private options: HighlightOptions
  private circleProgress: number = 0

  constructor(target: VividObject, options: HighlightOptions = {}) {
    this.id = generateId()
    this.target = target
    this.duration = options.duration ?? 1.5
    this.options = {
      highlightColor: '#ff6b6b',
      ...options
    }
  }

  start(): void {
    this.startTime = Date.now()
    this.completed = false
    this.circleProgress = 0
  }

  update(deltaTime: number): void {
    if (this.completed) return

    const elapsed = (Date.now() - this.startTime) / 1000
    const progress = Math.min(elapsed / this.duration, 1)
    
    this.circleProgress = progress

    if (progress >= 1) {
      this.completed = true
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    if (this.completed || this.circleProgress === 0) return

    // Get target bounds
    const bounds = this.target.getBounds()
    const centerX = (bounds.min.x + bounds.max.x) / 2
    const centerY = (bounds.min.y + bounds.max.y) / 2
    const width = bounds.max.x - bounds.min.x
    const height = bounds.max.y - bounds.min.y
    const radius = Math.max(width, height) / 2 + 20 // Extra padding

    ctx.save()
    
    // Set circle style
    const color = this.parseColor(this.options.highlightColor!)
    ctx.strokeStyle = `rgba(${Math.round(color.r * 255)}, ${Math.round(color.g * 255)}, ${Math.round(color.b * 255)}, ${color.a})`
    ctx.lineWidth = 3
    ctx.lineCap = 'round'

    // Draw partial circle based on progress
    const endAngle = this.circleProgress * 2 * Math.PI
    
    ctx.beginPath()
    ctx.arc(centerX * 80, centerY * 80, radius, 0, endAngle)
    ctx.stroke()
    
    ctx.restore()
  }

  private parseColor(color: Color | string): Color {
    if (typeof color === 'string') {
      const hex = color.replace('#', '')
      return {
        r: parseInt(hex.substr(0, 2), 16) / 255,
        g: parseInt(hex.substr(2, 2), 16) / 255,
        b: parseInt(hex.substr(4, 2), 16) / 255,
        a: 1
      }
    }
    return color
  }

  reset(): void {
    this.completed = false
    this.startTime = 0
    this.circleProgress = 0
  }
}