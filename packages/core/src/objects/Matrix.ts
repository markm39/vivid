import type { VividObject, Point2D, Color, Transform2D, Scale2D } from '../types.js'
import { generateId } from '../utils.js'
import { CoordinateSystemUtils } from '../CoordinateSystem.js'

export interface MatrixOptions {
  fontSize?: number
  color?: Color | string
  bracketStyle?: 'square' | 'round' | 'curly' | 'angle' | 'pipe' | 'none'
  cellPadding?: number
  rowSpacing?: number
  colSpacing?: number
  showGrid?: boolean
  gridColor?: Color | string
}

export class Matrix implements VividObject {
  id: string
  transform: Transform2D
  color: Color
  visible: boolean = true
  coordinateSystem?: VividObject

  private data: (string | number)[][]
  private fontSize: number
  private bracketStyle: string
  private cellPadding: number
  private rowSpacing: number
  private colSpacing: number
  private showGrid: boolean
  private gridColor: Color
  private cellDimensions: { width: number; height: number }[] = []

  constructor(data: (string | number)[][], options: MatrixOptions = {}) {
    this.id = generateId()
    this.data = data.map(row => [...row])
    this.fontSize = options.fontSize ?? 16
    this.bracketStyle = options.bracketStyle ?? 'square'
    this.cellPadding = options.cellPadding ?? 0.2
    this.rowSpacing = options.rowSpacing ?? 0.3
    this.colSpacing = options.colSpacing ?? 0.4
    this.showGrid = options.showGrid ?? false
    
    this.color = this.parseColor(options.color ?? '#ffffff')
    this.gridColor = this.parseColor(options.gridColor ?? '#666666')

    this.transform = {
      translate: { x: 0, y: 0 },
      scale: { x: 1, y: 1 },
      rotate: 0
    }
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

  private calculateCellDimensions(ctx: CanvasRenderingContext2D): void {
    ctx.font = `${this.fontSize}px Arial, monospace`
    this.cellDimensions = []

    const numRows = this.data.length
    const numCols = this.data[0]?.length ?? 0

    // Calculate max width for each column and max height for each row
    const colWidths = new Array(numCols).fill(0)
    const rowHeights = new Array(numRows).fill(this.fontSize / 80)

    for (let row = 0; row < numRows; row++) {
      for (let col = 0; col < numCols; col++) {
        const cellText = String(this.data[row][col])
        const metrics = ctx.measureText(cellText)
        colWidths[col] = Math.max(colWidths[col], metrics.width / 80 + this.cellPadding * 2)
      }
    }

    // Store dimensions for rendering
    for (let row = 0; row < numRows; row++) {
      for (let col = 0; col < numCols; col++) {
        this.cellDimensions.push({
          width: colWidths[col],
          height: rowHeights[row] + this.rowSpacing
        })
      }
    }
  }

  private getBracketPair(): { left: string; right: string } {
    switch (this.bracketStyle) {
      case 'round': return { left: '(', right: ')' }
      case 'curly': return { left: '{', right: '}' }
      case 'angle': return { left: '⟨', right: '⟩' }
      case 'pipe': return { left: '|', right: '|' }
      case 'square': return { left: '[', right: ']' }
      case 'none': return { left: '', right: '' }
      default: return { left: '[', right: ']' }
    }
  }

  update(deltaTime: number): void {
    // Matrix doesn't need regular updates
  }

  render(ctx: CanvasRenderingContext2D): void {
    if (!this.visible || this.data.length === 0) return

    ctx.save()

    // Apply world transform (including coordinate system)
    const worldTransform = this.getWorldTransform()
    const scale = CoordinateSystemUtils.getEffectiveScale2D(this)
    CoordinateSystemUtils.applyTransformToContextWithScale2D(ctx, worldTransform, scale)

    // Calculate cell dimensions
    this.calculateCellDimensions(ctx)

    const numRows = this.data.length
    const numCols = this.data[0]?.length ?? 0

    // Calculate total matrix dimensions
    const totalWidth = this.cellDimensions.slice(0, numCols).reduce((sum, cell) => sum + cell.width, 0)
    const totalHeight = numRows * (this.fontSize / 80 + this.rowSpacing)

    // Set text style
    ctx.fillStyle = `rgba(${Math.round(this.color.r * 255)}, ${Math.round(this.color.g * 255)}, ${Math.round(this.color.b * 255)}, ${this.color.a})`
    ctx.font = `${this.fontSize}px Arial, monospace`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    // Draw brackets
    const brackets = this.getBracketPair()
    if (brackets.left && brackets.right) {
      ctx.save()
      ctx.scale(1, -1) // Flip for readable brackets
      ctx.font = `${this.fontSize * 2}px Arial, monospace`
      ctx.textAlign = 'center'
      
      // Left bracket
      ctx.fillText(brackets.left, -totalWidth * 80 / 2 - 20, 0)
      // Right bracket
      ctx.fillText(brackets.right, totalWidth * 80 / 2 + 20, 0)
      ctx.restore()
    }

    // Draw grid if enabled
    if (this.showGrid) {
      ctx.strokeStyle = `rgba(${Math.round(this.gridColor.r * 255)}, ${Math.round(this.gridColor.g * 255)}, ${Math.round(this.gridColor.b * 255)}, ${this.gridColor.a})`
      ctx.lineWidth = 1

      // Vertical lines
      let xOffset = -totalWidth * 80 / 2
      for (let col = 0; col <= numCols; col++) {
        ctx.beginPath()
        ctx.moveTo(xOffset, -totalHeight * 80 / 2)
        ctx.lineTo(xOffset, totalHeight * 80 / 2)
        ctx.stroke()
        if (col < numCols) {
          xOffset += this.cellDimensions[col].width * 80
        }
      }

      // Horizontal lines
      let yOffset = -totalHeight * 80 / 2
      for (let row = 0; row <= numRows; row++) {
        ctx.beginPath()
        ctx.moveTo(-totalWidth * 80 / 2, yOffset)
        ctx.lineTo(totalWidth * 80 / 2, yOffset)
        ctx.stroke()
        if (row < numRows) {
          yOffset += (this.fontSize / 80 + this.rowSpacing) * 80
        }
      }
    }

    // Draw matrix elements
    ctx.scale(1, -1) // Flip for readable text
    let yPos = totalHeight * 80 / 2 - (this.fontSize / 80 + this.rowSpacing) * 80 / 2

    for (let row = 0; row < numRows; row++) {
      let xPos = -totalWidth * 80 / 2
      
      for (let col = 0; col < numCols; col++) {
        const cellWidth = this.cellDimensions[col].width * 80
        const cellText = String(this.data[row][col])
        
        ctx.fillText(cellText, xPos + cellWidth / 2, -yPos)
        xPos += cellWidth
      }
      
      yPos -= (this.fontSize / 80 + this.rowSpacing) * 80
    }

    ctx.restore()
  }

  getBounds(): { min: Point2D; max: Point2D } {
    const numRows = this.data.length
    const numCols = this.data[0]?.length ?? 0
    
    // Rough estimation - would be more accurate after rendering
    const width = numCols * 1.5 + 1 // Bracket space
    const height = numRows * 0.8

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

  // Matrix manipulation methods
  setData(data: (string | number)[][]): this {
    this.data = data.map(row => [...row])
    return this
  }

  getData(): (string | number)[][] {
    return this.data.map(row => [...row])
  }

  setElement(row: number, col: number, value: string | number): this {
    if (row >= 0 && row < this.data.length && col >= 0 && col < this.data[row].length) {
      this.data[row][col] = value
    }
    return this
  }

  getElement(row: number, col: number): string | number | undefined {
    return this.data[row]?.[col]
  }

  getDimensions(): { rows: number; cols: number } {
    return {
      rows: this.data.length,
      cols: this.data[0]?.length ?? 0
    }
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

  // Coordinate system methods
  setCoordinateSystem(axes: VividObject): this {
    this.coordinateSystem = axes
    return this
  }

  getWorldTransform(): Transform2D {
    return CoordinateSystemUtils.getWorldTransform(this)
  }
}

export class Table extends Matrix {
  constructor(data: (string | number)[][], options: MatrixOptions = {}) {
    super(data, {
      bracketStyle: 'none',
      showGrid: true,
      cellPadding: 0.3,
      ...options
    })
  }
}