import type { VividObject, Point2D, Color, Transform2D, Scale2D } from '../types.js'
import { generateId } from '../utils.js'
import { CoordinateSystemUtils } from '../CoordinateSystem.js'

export interface GraphNode {
  id: string
  label?: string
  position?: Point2D
  color?: Color | string
  size?: number
  data?: any
}

export interface GraphEdge {
  from: string
  to: string
  label?: string
  weight?: number
  color?: Color | string
  width?: number
  directed?: boolean
}

export interface GraphOptions {
  nodeRadius?: number
  nodeColor?: Color | string
  edgeColor?: Color | string
  edgeWidth?: number
  labelSize?: number
  labelColor?: Color | string
  showLabels?: boolean
  showWeights?: boolean
  layout?: 'manual' | 'circle' | 'grid' | 'force'
  spacing?: number
}

export class Graph implements VividObject {
  id: string
  transform: Transform2D
  color: Color
  visible: boolean = true
  coordinateSystem?: VividObject

  private nodes: Map<string, GraphNode> = new Map()
  private edges: GraphEdge[] = []
  private nodeRadius: number
  private nodeColor: Color
  private edgeColor: Color
  private edgeWidth: number
  private labelSize: number
  private labelColor: Color
  private showLabels: boolean
  private showWeights: boolean
  private layout: string
  private spacing: number

  constructor(options: GraphOptions = {}) {
    this.id = generateId()
    
    this.nodeRadius = options.nodeRadius ?? 0.3
    this.edgeWidth = options.edgeWidth ?? 2
    this.labelSize = options.labelSize ?? 12
    this.showLabels = options.showLabels ?? true
    this.showWeights = options.showWeights ?? false
    this.layout = options.layout ?? 'circle'
    this.spacing = options.spacing ?? 2

    this.nodeColor = this.parseColor(options.nodeColor ?? '#3b82f6')
    this.edgeColor = this.parseColor(options.edgeColor ?? '#ffffff')
    this.labelColor = this.parseColor(options.labelColor ?? '#ffffff')
    this.color = this.nodeColor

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

  private calculateLayout(): void {
    const nodeArray = Array.from(this.nodes.values())
    
    switch (this.layout) {
      case 'circle':
        this.circleLayout(nodeArray)
        break
      case 'grid':
        this.gridLayout(nodeArray)
        break
      case 'force':
        this.forceLayout(nodeArray)
        break
      case 'manual':
        // Positions are set manually
        break
    }
  }

  private circleLayout(nodeArray: GraphNode[]): void {
    const radius = this.spacing
    const angleStep = (2 * Math.PI) / nodeArray.length

    nodeArray.forEach((node, index) => {
      if (!node.position) {
        const angle = index * angleStep
        node.position = {
          x: Math.cos(angle) * radius,
          y: Math.sin(angle) * radius
        }
      }
    })
  }

  private gridLayout(nodeArray: GraphNode[]): void {
    const cols = Math.ceil(Math.sqrt(nodeArray.length))
    const rows = Math.ceil(nodeArray.length / cols)

    nodeArray.forEach((node, index) => {
      if (!node.position) {
        const row = Math.floor(index / cols)
        const col = index % cols
        node.position = {
          x: (col - (cols - 1) / 2) * this.spacing,
          y: (row - (rows - 1) / 2) * this.spacing
        }
      }
    })
  }

  private forceLayout(nodeArray: GraphNode[]): void {
    // Simple force-directed layout
    const iterations = 50
    const repulsion = 1
    const attraction = 0.1

    // Initialize random positions if not set
    nodeArray.forEach(node => {
      if (!node.position) {
        node.position = {
          x: (Math.random() - 0.5) * this.spacing * 2,
          y: (Math.random() - 0.5) * this.spacing * 2
        }
      }
    })

    for (let iter = 0; iter < iterations; iter++) {
      const forces = new Map<string, Point2D>()

      // Initialize forces
      nodeArray.forEach(node => {
        forces.set(node.id, { x: 0, y: 0 })
      })

      // Repulsion between all nodes
      for (let i = 0; i < nodeArray.length; i++) {
        for (let j = i + 1; j < nodeArray.length; j++) {
          const nodeA = nodeArray[i]
          const nodeB = nodeArray[j]
          const forceA = forces.get(nodeA.id)!
          const forceB = forces.get(nodeB.id)!

          const dx = nodeA.position!.x - nodeB.position!.x
          const dy = nodeA.position!.y - nodeB.position!.y
          const distance = Math.sqrt(dx * dx + dy * dy)

          if (distance > 0) {
            const force = repulsion / (distance * distance)
            const fx = (dx / distance) * force
            const fy = (dy / distance) * force

            forceA.x += fx
            forceA.y += fy
            forceB.x -= fx
            forceB.y -= fy
          }
        }
      }

      // Attraction along edges
      this.edges.forEach(edge => {
        const nodeA = this.nodes.get(edge.from)
        const nodeB = this.nodes.get(edge.to)
        if (nodeA && nodeB && nodeA.position && nodeB.position) {
          const forceA = forces.get(nodeA.id)!
          const forceB = forces.get(nodeB.id)!

          const dx = nodeB.position.x - nodeA.position.x
          const dy = nodeB.position.y - nodeA.position.y
          const distance = Math.sqrt(dx * dx + dy * dy)

          if (distance > 0) {
            const force = attraction * distance
            const fx = (dx / distance) * force
            const fy = (dy / distance) * force

            forceA.x += fx
            forceA.y += fy
            forceB.x -= fx
            forceB.y -= fy
          }
        }
      })

      // Apply forces
      nodeArray.forEach(node => {
        const force = forces.get(node.id)!
        node.position!.x += force.x * 0.1
        node.position!.y += force.y * 0.1
      })
    }
  }

  update(deltaTime: number): void {
    // Graph layout could be updated dynamically
  }

  render(ctx: CanvasRenderingContext2D): void {
    if (!this.visible) return

    ctx.save()

    // Apply world transform (including coordinate system)
    const worldTransform = this.getWorldTransform()
    const scale = CoordinateSystemUtils.getEffectiveScale2D(this)
    CoordinateSystemUtils.applyTransformToContextWithScale2D(ctx, worldTransform, scale)

    // Calculate layout if needed
    this.calculateLayout()

    // Draw edges first
    this.edges.forEach(edge => {
      const fromNode = this.nodes.get(edge.from)
      const toNode = this.nodes.get(edge.to)
      
      if (fromNode?.position && toNode?.position) {
        const edgeColor = edge.color ? this.parseColor(edge.color) : this.edgeColor
        ctx.strokeStyle = `rgba(${Math.round(edgeColor.r * 255)}, ${Math.round(edgeColor.g * 255)}, ${Math.round(edgeColor.b * 255)}, ${edgeColor.a})`
        ctx.lineWidth = edge.width ?? this.edgeWidth

        ctx.beginPath()
        ctx.moveTo(fromNode.position.x * 80, fromNode.position.y * 80)
        ctx.lineTo(toNode.position.x * 80, toNode.position.y * 80)
        ctx.stroke()

        // Draw arrow for directed edges
        if (edge.directed) {
          const dx = toNode.position.x - fromNode.position.x
          const dy = toNode.position.y - fromNode.position.y
          const length = Math.sqrt(dx * dx + dy * dy)
          
          if (length > 0) {
            const arrowSize = 0.2
            const arrowX = toNode.position.x - (dx / length) * this.nodeRadius
            const arrowY = toNode.position.y - (dy / length) * this.nodeRadius
            
            ctx.save()
            ctx.translate(arrowX * 80, arrowY * 80)
            ctx.rotate(Math.atan2(dy, dx))
            
            ctx.beginPath()
            ctx.moveTo(0, 0)
            ctx.lineTo(-arrowSize * 80, -arrowSize * 80 / 2)
            ctx.lineTo(-arrowSize * 80, arrowSize * 80 / 2)
            ctx.closePath()
            ctx.fillStyle = ctx.strokeStyle
            ctx.fill()
            
            ctx.restore()
          }
        }

        // Draw edge labels/weights
        if ((this.showWeights && edge.weight !== undefined) || edge.label) {
          const midX = (fromNode.position.x + toNode.position.x) / 2
          const midY = (fromNode.position.y + toNode.position.y) / 2
          const text = edge.label ?? edge.weight?.toString() ?? ''

          ctx.save()
          ctx.scale(1, -1)
          ctx.fillStyle = `rgba(${Math.round(this.labelColor.r * 255)}, ${Math.round(this.labelColor.g * 255)}, ${Math.round(this.labelColor.b * 255)}, ${this.labelColor.a})`
          ctx.font = `${this.labelSize}px Arial, sans-serif`
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(text, midX * 80, -midY * 80)
          ctx.restore()
        }
      }
    })

    // Draw nodes
    this.nodes.forEach(node => {
      if (node.position) {
        const nodeColor = node.color ? this.parseColor(node.color) : this.nodeColor
        const nodeSize = node.size ?? this.nodeRadius

        ctx.fillStyle = `rgba(${Math.round(nodeColor.r * 255)}, ${Math.round(nodeColor.g * 255)}, ${Math.round(nodeColor.b * 255)}, ${nodeColor.a})`
        
        ctx.beginPath()
        ctx.arc(node.position.x * 80, node.position.y * 80, nodeSize * 80, 0, 2 * Math.PI)
        ctx.fill()

        // Draw node labels
        if (this.showLabels && node.label) {
          ctx.save()
          ctx.scale(1, -1)
          ctx.fillStyle = `rgba(${Math.round(this.labelColor.r * 255)}, ${Math.round(this.labelColor.g * 255)}, ${Math.round(this.labelColor.b * 255)}, ${this.labelColor.a})`
          ctx.font = `${this.labelSize}px Arial, sans-serif`
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(node.label, node.position.x * 80, -node.position.y * 80)
          ctx.restore()
        }
      }
    })

    ctx.restore()
  }

  getBounds(): { min: Point2D; max: Point2D } {
    let minX = Infinity, maxX = -Infinity
    let minY = Infinity, maxY = -Infinity

    this.nodes.forEach(node => {
      if (node.position) {
        const size = node.size ?? this.nodeRadius
        minX = Math.min(minX, node.position.x - size)
        maxX = Math.max(maxX, node.position.x + size)
        minY = Math.min(minY, node.position.y - size)
        maxY = Math.max(maxY, node.position.y + size)
      }
    })

    return {
      min: { 
        x: this.transform.translate.x + (minX || -2),
        y: this.transform.translate.y + (minY || -2)
      },
      max: { 
        x: this.transform.translate.x + (maxX || 2),
        y: this.transform.translate.y + (maxY || 2)
      }
    }
  }

  // Graph manipulation methods
  addNode(node: GraphNode): this {
    this.nodes.set(node.id, { ...node })
    return this
  }

  removeNode(nodeId: string): this {
    this.nodes.delete(nodeId)
    this.edges = this.edges.filter(edge => edge.from !== nodeId && edge.to !== nodeId)
    return this
  }

  addEdge(edge: GraphEdge): this {
    this.edges.push({ ...edge })
    return this
  }

  removeEdge(from: string, to: string): this {
    this.edges = this.edges.filter(edge => !(edge.from === from && edge.to === to))
    return this
  }

  getNode(nodeId: string): GraphNode | undefined {
    return this.nodes.get(nodeId)
  }

  getEdges(): GraphEdge[] {
    return [...this.edges]
  }

  setLayout(layout: string): this {
    this.layout = layout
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

  // Coordinate system methods
  setCoordinateSystem(axes: VividObject): this {
    this.coordinateSystem = axes
    return this
  }

  getWorldTransform(): Transform2D {
    return CoordinateSystemUtils.getWorldTransform(this)
  }
}

export class Tree extends Graph {
  constructor(options: GraphOptions = {}) {
    super({
      layout: 'manual',
      ...options
    })
  }

  // Build tree from hierarchical data
  buildFromData(data: any, nodeId: string = 'root', position: Point2D = { x: 0, y: 0 }, level: number = 0): this {
    // Add current node
    this.addNode({
      id: nodeId,
      label: data.label || nodeId,
      position,
      data
    })

    // Add children
    if (data.children && Array.isArray(data.children)) {
      const childSpacing = 2 / (level + 1) // Adjust spacing by level
      const startX = position.x - (data.children.length - 1) * childSpacing / 2

      data.children.forEach((child: any, index: number) => {
        const childId = `${nodeId}_${index}`
        const childPosition = {
          x: startX + index * childSpacing,
          y: position.y - 1.5 // Move down
        }

        this.addEdge({
          from: nodeId,
          to: childId,
          directed: true
        })

        this.buildFromData(child, childId, childPosition, level + 1)
      })
    }

    return this
  }
}