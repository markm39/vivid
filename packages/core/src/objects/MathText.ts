import type { VividObject, Point2D, Color, Transform2D, Scale2D } from '../types.js'
import { generateId } from '../utils.js'
import { CoordinateSystemUtils } from '../CoordinateSystem.js'
import * as katex from 'katex'

export interface MathTextOptions {
  fontSize?: number
  color?: Color | string
  backgroundColor?: Color | string
  fontFamily?: string
  padding?: number
  renderMode?: 'katex' | 'unicode'
}

export class MathText implements VividObject {
  id: string
  transform: Transform2D
  color: Color
  visible: boolean = true
  coordinateSystem?: VividObject

  private mathExpression: string
  private fontSize: number
  private fontFamily: string
  private backgroundColor: Color | null
  private padding: number
  private renderMode: 'katex' | 'unicode'
  private renderedContent: string = ''
  private textMetrics: { width: number; height: number } = { width: 0, height: 0 }

  constructor(mathExpression: string, options: MathTextOptions = {}) {
    this.id = generateId()
    this.mathExpression = mathExpression
    this.fontSize = options.fontSize ?? 16
    this.fontFamily = options.fontFamily ?? 'Computer Modern, Times, serif'
    this.padding = options.padding ?? 0.1
    this.renderMode = options.renderMode ?? 'katex'
    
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
        r: parseInt(hex.substring(0, 2), 16) / 255,
        g: parseInt(hex.substring(2, 4), 16) / 255,
        b: parseInt(hex.substring(4, 6), 16) / 255,
        a: 1
      }
    }
    return color
  }

  private processExpression(): void {
    switch (this.renderMode) {
      case 'katex':
        this.renderedContent = this.renderWithKaTeX(this.mathExpression)
        break
      case 'unicode':
        this.renderedContent = this.convertToUnicode(this.mathExpression)
        break
      default:
        this.renderedContent = this.renderWithKaTeX(this.mathExpression)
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
      // Escape regex special characters properly
      const escapedLatex = latex.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      result = result.replace(new RegExp(escapedLatex, 'g'), unicode)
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

  private cachedSvgImage: HTMLImageElement | null = null
  private lastExpression: string = ''

  private renderWithKaTeX(expression: string): string {
    try {
      
      // Use KaTeX to render LaTeX to HTML string  
      const htmlString = katex.renderToString(expression, {
        throwOnError: false,
        displayMode: false,
        output: 'html'
      })
      
      
      // If expression changed, clear cached image to trigger re-render
      if (expression !== this.lastExpression) {
        this.cachedSvgImage = null
        this.lastExpression = expression
        
        // Create SVG with embedded HTML (foreignObject) for rendering to canvas
        this.createSvgImage(htmlString)
      } else {
      }
      
      return htmlString
    } catch (error) {
      // Fall back to Unicode if KaTeX fails
      return this.convertToUnicode(expression)
    }
  }

  private createSvgImage(htmlString: string): void {
    try {
      
      // Create a temporary element to measure dimensions
      const tempDiv = document.createElement('div')
      tempDiv.style.position = 'absolute'
      tempDiv.style.left = '-9999px'
      tempDiv.style.fontSize = `${this.fontSize}px`
      tempDiv.style.fontFamily = this.fontFamily
      tempDiv.style.visibility = 'hidden'
      tempDiv.innerHTML = htmlString
      document.body.appendChild(tempDiv)
      
      const rect = tempDiv.getBoundingClientRect()
      const width = Math.max(rect.width, 20)
      const height = Math.max(rect.height, 20)
      
      
      // Store metrics - use dynamic scale
      const currentScale = CoordinateSystemUtils.getEffectiveScale2D(this)
      const avgScale = (currentScale.x + currentScale.y) / 2
      this.textMetrics.width = width / avgScale
      this.textMetrics.height = height / avgScale
      
      // Create SVG with foreignObject containing the rendered HTML
      const svgString = `
        <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
          <foreignObject width="100%" height="100%">
            <div xmlns="http://www.w3.org/1999/xhtml" style="
              font-size: ${this.fontSize}px; 
              font-family: ${this.fontFamily}; 
              color: rgba(${Math.round(this.color.r * 255)}, ${Math.round(this.color.g * 255)}, ${Math.round(this.color.b * 255)}, ${this.color.a});
              margin: 0;
              padding: 0;
            ">
              ${htmlString}
            </div>
          </foreignObject>
        </svg>
      `
      
      
      // Create image from SVG
      this.cachedSvgImage = new Image()
      const svgBlob = new Blob([svgString], { type: 'image/svg+xml' })
      const url = URL.createObjectURL(svgBlob)
      
      this.cachedSvgImage.onload = () => {
        URL.revokeObjectURL(url)
      }
      
      this.cachedSvgImage.onerror = (error) => {
        URL.revokeObjectURL(url)
        this.cachedSvgImage = null
      }
      
      this.cachedSvgImage.src = url
      
      // Clean up temp element
      document.body.removeChild(tempDiv)
      
    } catch (error) {
      this.cachedSvgImage = null
    }
  }

  update(deltaTime: number): void {
    // MathText doesn't need regular updates unless animating
  }

  render(ctx: CanvasRenderingContext2D): void {
    if (!this.visible) return

    ctx.save()

    // Apply world transform (includes coordinate system)
    const worldTransform = this.getWorldTransform()
    const scale = CoordinateSystemUtils.getEffectiveScale2D(this)
    
    // Apply transform manually for text (special handling for Y-axis)
    ctx.translate(worldTransform.translate.x * scale.x, worldTransform.translate.y * scale.y)
    ctx.scale(worldTransform.scale.x, -worldTransform.scale.y) // Flip Y to counteract canvas coordinates
    ctx.rotate(-worldTransform.rotate) // Negative to counteract the Y flip

    // Check if we have a rendered SVG image from KaTeX
    if (this.renderMode === 'katex' && this.cachedSvgImage && this.cachedSvgImage.complete) {
      // Draw the pre-rendered KaTeX SVG image
      ctx.drawImage(this.cachedSvgImage, 0, -this.cachedSvgImage.height)
    } else {
      if (this.renderMode === 'katex') {
      }
      
      // Fall back to Unicode or text rendering
      let textToRender = this.renderMode === 'unicode' ? this.renderedContent : this.convertToUnicode(this.mathExpression)
      
      // Calculate text metrics
      ctx.font = `${this.fontSize}px ${this.fontFamily}`
      const metrics = ctx.measureText(textToRender)
      const currentScale = CoordinateSystemUtils.getEffectiveScale2D(this)
      const avgScale = (currentScale.x + currentScale.y) / 2
      this.textMetrics.width = metrics.width / avgScale
      this.textMetrics.height = this.fontSize / avgScale

      // Draw background if specified
      if (this.backgroundColor) {
        ctx.fillStyle = `rgba(${Math.round(this.backgroundColor.r * 255)}, ${Math.round(this.backgroundColor.g * 255)}, ${Math.round(this.backgroundColor.b * 255)}, ${this.backgroundColor.a})`
        const currentScale = CoordinateSystemUtils.getEffectiveScale2D(this)
        const avgScale = (currentScale.x + currentScale.y) / 2
        ctx.fillRect(
          -this.padding * avgScale, 
          -this.fontSize - this.padding * avgScale,
          metrics.width + 2 * this.padding * avgScale,
          this.fontSize + 2 * this.padding * avgScale
        )
      }

      // Set text style
      ctx.fillStyle = `rgba(${Math.round(this.color.r * 255)}, ${Math.round(this.color.g * 255)}, ${Math.round(this.color.b * 255)}, ${this.color.a})`
      ctx.textAlign = 'left'
      ctx.textBaseline = 'bottom'

      // Draw text
      ctx.fillText(textToRender, 0, 0)
    }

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
    // Clear previous cached image to trigger re-render
    this.cachedSvgImage = null
    this.lastExpression = ''
    // Process the new expression
    this.processExpression()
    return this
  }

  setText(text: string): this {
    return this.setExpression(text)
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
  
  // Coordinate system methods
  setCoordinateSystem(axes: VividObject): this {
    this.coordinateSystem = axes
    return this
  }
  
  getWorldTransform(): Transform2D {
    return CoordinateSystemUtils.getWorldTransform(this)
  }
}