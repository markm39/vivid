import type { VividObject, Point2D, Color, Transform2D } from '../types.js'
import { generateId } from '../utils.js'

export interface MathTextOptions {
  fontSize?: number
  color?: Color | string
  backgroundColor?: Color | string
  fontFamily?: string
  padding?: number
  renderMode?: 'katex' | 'mathjax' | 'unicode' | 'svg'
}

export class MathText implements VividObject {
  id: string
  transform: Transform2D
  color: Color
  visible: boolean = true

  private mathExpression: string
  private fontSize: number
  private fontFamily: string
  private backgroundColor: Color | null
  private padding: number
  private renderMode: 'katex' | 'mathjax' | 'unicode' | 'svg'
  private renderedContent: string = ''
  private textMetrics: { width: number; height: number } = { width: 0, height: 0 }

  constructor(mathExpression: string, options: MathTextOptions = {}) {
    this.id = generateId()
    this.mathExpression = mathExpression
    this.fontSize = options.fontSize ?? 16
    this.fontFamily = options.fontFamily ?? 'Computer Modern, Times, serif'
    this.padding = options.padding ?? 0.1
    this.renderMode = options.renderMode ?? 'unicode'
    
    this.color = this.parseColor(options.color ?? '#ffffff')
    this.backgroundColor = options.backgroundColor ? this.parseColor(options.backgroundColor) : null

    this.transform = {
      translate: { x: 0, y: 0 },
      scale: { x: 1, y: 1 },
      rotate: 0
    }

    this.processExpression()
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

  private processExpression(): void {
    switch (this.renderMode) {
      case 'unicode':
        this.renderedContent = this.convertToUnicode(this.mathExpression)
        break
      case 'svg':
        this.renderedContent = this.convertToSVG(this.mathExpression)
        break
      case 'katex':
      case 'mathjax':
        // For now, fall back to unicode until proper LaTeX rendering is implemented
        this.renderedContent = this.convertToUnicode(this.mathExpression)
        break
      default:
        this.renderedContent = this.mathExpression
    }
  }

  private convertToUnicode(expression: string): string {
    // Convert common LaTeX expressions to Unicode equivalents
    const conversions: { [key: string]: string } = {
      // Greek letters
      '\\alpha': 'α', '\\beta': 'β', '\\gamma': 'γ', '\\delta': 'δ',
      '\\epsilon': 'ε', '\\zeta': 'ζ', '\\eta': 'η', '\\theta': 'θ',
      '\\iota': 'ι', '\\kappa': 'κ', '\\lambda': 'λ', '\\mu': 'μ',
      '\\nu': 'ν', '\\xi': 'ξ', '\\pi': 'π', '\\rho': 'ρ',
      '\\sigma': 'σ', '\\tau': 'τ', '\\upsilon': 'υ', '\\phi': 'φ',
      '\\chi': 'χ', '\\psi': 'ψ', '\\omega': 'ω',
      
      // Capital Greek letters
      '\\Alpha': 'Α', '\\Beta': 'Β', '\\Gamma': 'Γ', '\\Delta': 'Δ',
      '\\Epsilon': 'Ε', '\\Zeta': 'Ζ', '\\Eta': 'Η', '\\Theta': 'Θ',
      '\\Iota': 'Ι', '\\Kappa': 'Κ', '\\Lambda': 'Λ', '\\Mu': 'Μ',
      '\\Nu': 'Ν', '\\Xi': 'Ξ', '\\Pi': 'Π', '\\Rho': 'Ρ',
      '\\Sigma': 'Σ', '\\Tau': 'Τ', '\\Upsilon': 'Υ', '\\Phi': 'Φ',
      '\\Chi': 'Χ', '\\Psi': 'Ψ', '\\Omega': 'Ω',

      // Mathematical symbols
      '\\infty': '∞', '\\partial': '∂', '\\nabla': '∇',
      '\\sum': '∑', '\\prod': '∏', '\\int': '∫',
      '\\pm': '±', '\\mp': '∓', '\\times': '×', '\\div': '÷',
      '\\leq': '≤', '\\geq': '≥', '\\neq': '≠', '\\approx': '≈',
      '\\equiv': '≡', '\\propto': '∝', '\\sim': '∼',
      '\\in': '∈', '\\notin': '∉', '\\subset': '⊂', '\\supset': '⊃',
      '\\cup': '∪', '\\cap': '∩', '\\union': '∪', '\\intersection': '∩',
      '\\rightarrow': '→', '\\leftarrow': '←', '\\leftrightarrow': '↔',
      '\\Rightarrow': '⇒', '\\Leftarrow': '⇐', '\\Leftrightarrow': '⇔',
      '\\forall': '∀', '\\exists': '∃', '\\neg': '¬',
      '\\land': '∧', '\\lor': '∨', '\\oplus': '⊕',
      
      // Superscripts
      '^2': '²', '^3': '³', '^1': '¹', '^0': '⁰',
      '^4': '⁴', '^5': '⁵', '^6': '⁶', '^7': '⁷', '^8': '⁸', '^9': '⁹',
      
      // Subscripts  
      '_0': '₀', '_1': '₁', '_2': '₂', '_3': '₃', '_4': '₄',
      '_5': '₅', '_6': '₆', '_7': '₇', '_8': '₈', '_9': '₉',
      
      // Fractions
      '\\frac{1}{2}': '½', '\\frac{1}{3}': '⅓', '\\frac{2}{3}': '⅔',
      '\\frac{1}{4}': '¼', '\\frac{3}{4}': '¾', '\\frac{1}{8}': '⅛',
      
      // Special functions
      '\\sqrt': '√', '\\angle': '∠', '\\degree': '°'
    }

    let result = expression
    for (const [latex, unicode] of Object.entries(conversions)) {
      result = result.replace(new RegExp(latex.replace(/\\/g, '\\\\'), 'g'), unicode)
    }

    // Handle simple fractions like \frac{a}{b}
    result = result.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1)/($2)')
    
    // Handle superscripts in braces like ^{n+1}
    result = result.replace(/\^\{([^}]+)\}/g, '^($1)')
    
    // Handle subscripts in braces like _{i,j}
    result = result.replace(/\_\{([^}]+)\}/g, '_($1)')

    // Remove remaining backslashes for unknown commands
    result = result.replace(/\\[a-zA-Z]+/g, '')

    return result
  }

  private convertToSVG(expression: string): string {
    // Placeholder for SVG rendering - would integrate with a math rendering library
    return this.convertToUnicode(expression)
  }

  update(deltaTime: number): void {
    // MathText doesn't need regular updates unless animating
  }

  render(ctx: CanvasRenderingContext2D): void {
    if (!this.visible) return

    ctx.save()

    // Apply 2D transform
    ctx.translate(this.transform.translate.x * 80, this.transform.translate.y * 80)
    ctx.scale(this.transform.scale.x, this.transform.scale.y)
    ctx.rotate(this.transform.rotate)

    // Calculate text metrics
    ctx.font = `${this.fontSize}px ${this.fontFamily}`
    const metrics = ctx.measureText(this.renderedContent)
    this.textMetrics.width = metrics.width / 80
    this.textMetrics.height = this.fontSize / 80

    // Draw background if specified
    if (this.backgroundColor) {
      ctx.fillStyle = `rgba(${Math.round(this.backgroundColor.r * 255)}, ${Math.round(this.backgroundColor.g * 255)}, ${Math.round(this.backgroundColor.b * 255)}, ${this.backgroundColor.a})`
      ctx.fillRect(
        -this.padding * 80, 
        -this.fontSize - this.padding * 80,
        metrics.width + 2 * this.padding * 80,
        this.fontSize + 2 * this.padding * 80
      )
    }

    // Set text style
    ctx.fillStyle = `rgba(${Math.round(this.color.r * 255)}, ${Math.round(this.color.g * 255)}, ${Math.round(this.color.b * 255)}, ${this.color.a})`
    ctx.textAlign = 'left'
    ctx.textBaseline = 'bottom'

    // Flip for readable text
    ctx.scale(1, -1)
    ctx.fillText(this.renderedContent, 0, 0)

    ctx.restore()
  }

  getBounds(): { min: Point2D; max: Point2D } {
    return {
      min: { 
        x: this.transform.translate.x - this.padding,
        y: this.transform.translate.y - this.textMetrics.height - this.padding
      },
      max: { 
        x: this.transform.translate.x + this.textMetrics.width + this.padding,
        y: this.transform.translate.y + this.padding
      }
    }
  }

  // Text manipulation methods
  setExpression(expression: string): this {
    this.mathExpression = expression
    this.processExpression()
    return this
  }

  getExpression(): string {
    return this.mathExpression
  }

  setFontSize(size: number): this {
    this.fontSize = size
    return this
  }

  setColor(color: Color | string): this {
    this.color = this.parseColor(color)
    return this
  }

  // Manim-like positioning methods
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
}