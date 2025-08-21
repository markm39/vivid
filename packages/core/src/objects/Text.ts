import type { VividObject, Point2D, Color, Transform2D, Scale2D } from '../types.js'
import { generateId } from '../utils.js'
import { CoordinateSystemUtils } from '../CoordinateSystem.js'

export interface TextOptions {
  text?: string
  fontSize?: number
  fontFamily?: string
  color?: Color | string
  align?: 'left' | 'center' | 'right'
  baseline?: 'top' | 'middle' | 'bottom' | 'alphabetic'
}

export class Text implements VividObject {
  id: string
  transform: Transform2D
  color: Color
  visible: boolean = true
  coordinateSystem?: VividObject

  private text: string
  private fontSize: number
  private fontFamily: string
  private align: CanvasTextAlign
  private baseline: CanvasTextBaseline

  constructor(text: string = '', options: TextOptions = {}) {
    this.id = generateId()
    this.text = text
    this.fontSize = options.fontSize ?? 24
    this.fontFamily = options.fontFamily ?? 'Arial, sans-serif'
    this.color = this.parseColor(options.color ?? '#ffffff')
    this.align = options.align ?? 'center'
    this.baseline = options.baseline ?? 'middle'

    this.transform = {
      translate: { x: 0, y: 0 },
      scale: { x: 1, y: 1 },
      rotate: 0
    }
  }

  private parseColor(color: Color | string): Color {
    if (typeof color === 'string') {
      // Simple hex color parsing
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

  update(deltaTime: number): void {
    // Override for custom update logic
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.save()
    
    // Apply world transform (includes coordinate system)
    const worldTransform = this.getWorldTransform()
    const scale = CoordinateSystemUtils.getEffectiveScale2D(this)
    
    // Apply transform manually for text (special handling for Y-axis)
    ctx.translate(worldTransform.translate.x * scale.x, worldTransform.translate.y * scale.y)
    ctx.scale(worldTransform.scale.x, -worldTransform.scale.y) // Flip Y to counteract canvas coordinates
    ctx.rotate(-worldTransform.rotate) // Negative to counteract the Y flip

    // Set text properties
    ctx.font = `${this.fontSize}px ${this.fontFamily}`
    ctx.textAlign = this.align
    ctx.textBaseline = this.baseline
    ctx.fillStyle = `rgba(${Math.round(this.color.r * 255)}, ${Math.round(this.color.g * 255)}, ${Math.round(this.color.b * 255)}, ${this.color.a})`

    // Draw text
    ctx.fillText(this.text, 0, 0)

    ctx.restore()
  }

  getBounds(): { min: Point2D; max: Point2D } {
    // Rough text bounds estimation - could be improved with actual text measurement
    const width = this.text.length * this.fontSize * 0.6 * this.transform.scale.x
    const height = this.fontSize * this.transform.scale.y
    
    return {
      min: { 
        x: this.transform.translate.x - width / 2, 
        y: this.transform.translate.y - height / 2 
      },
      max: { 
        x: this.transform.translate.x + width / 2, 
        y: this.transform.translate.y + height / 2 
      }
    }
  }

  // Text manipulation methods
  setText(newText: string): this {
    this.text = newText
    return this
  }
  
  getText(): string {
    return this.text
  }

  // Manim-like positioning methods
  move_to(point: Point2D): this {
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

  // Text-specific methods

  setFontSize(size: number): this {
    this.fontSize = size
    return this
  }

  // Animation property getters
  get animate(): {
    move_to: (point: Point2D, options?: any) => Text
    scale: (factor: number, options?: any) => Text
    rotate: (angle: number, options?: any) => Text
  } {
    return {
      move_to: (point: Point2D, options?: any) => {
        return this.move_to(point)
      },
      scale: (factor: number, options?: any) => {
        return this.scale(factor)
      },
      rotate: (angle: number, options?: any) => {
        return this.rotate(angle)
      }
    }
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

// Unicode math symbol helper functions
export const MathSymbols = {
  // Greek letters
  alpha: 'α',
  beta: 'β', 
  gamma: 'γ',
  delta: 'δ',
  epsilon: 'ε',
  theta: 'θ',
  lambda: 'λ',
  mu: 'μ',
  pi: 'π',
  sigma: 'σ',
  phi: 'φ',
  omega: 'ω',
  
  // Uppercase Greek
  Alpha: 'Α',
  Beta: 'Β',
  Gamma: 'Γ',
  Delta: 'Δ',
  Theta: 'Θ',
  Lambda: 'Λ',
  Pi: 'Π',
  Sigma: 'Σ',
  Phi: 'Φ',
  Omega: 'Ω',
  
  // Mathematical operators
  plus: '+',
  minus: '−',
  multiply: '×',
  divide: '÷',
  equals: '=',
  approx: '≈',
  infinity: '∞',
  integral: '∫',
  sum: '∑',
  product: '∏',
  sqrt: '√',
  
  // Set theory
  element: '∈',
  subset: '⊂',
  superset: '⊃',
  union: '∪',
  intersection: '∩',
  
  // Logic
  and: '∧',
  or: '∨',
  not: '¬',
  implies: '⇒',
  iff: '⇔',
  
  // Arrows
  rightArrow: '→',
  leftArrow: '←',
  upArrow: '↑',
  downArrow: '↓',
  
  // Subscript and superscript numbers
  sub0: '₀', sub1: '₁', sub2: '₂', sub3: '₃', sub4: '₄',
  sub5: '₅', sub6: '₆', sub7: '₇', sub8: '₈', sub9: '₉',
  sup0: '⁰', sup1: '¹', sup2: '²', sup3: '³', sup4: '⁴',
  sup5: '⁵', sup6: '⁶', sup7: '⁷', sup8: '⁸', sup9: '⁹'
}