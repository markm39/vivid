import EventEmitter from 'eventemitter3'
import type { VividObject, Animation, AnimationOptions, Point3D } from './types.js'
import { Timeline } from './Timeline.js'
import { UpdaterManager } from './Updater.js'
import type { UpdaterFunction, UpdaterOptions } from './Updater.js'

export class Scene extends EventEmitter {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private objects: Set<VividObject> = new Set()
  private timeline: Timeline = new Timeline()
  private updaterManager: UpdaterManager = new UpdaterManager()
  private animationId: number | null = null
  private lastTime: number = 0
  private isPlaying: boolean = false
  
  // 3D Camera controls
  private camera3D: {
    theta: number // Horizontal angle
    phi: number   // Vertical angle  
    radius: number
    lockVertical: boolean // Lock to horizontal rotation only
    isDragging: boolean
    lastMouseX: number
    lastMouseY: number
  } = {
    theta: Math.PI / 4,
    phi: Math.PI / 4, // Larger positive angle (45°) for better side view
    radius: 5,
    lockVertical: true, // Default to locked (horizontal only)
    isDragging: false,
    lastMouseX: 0,
    lastMouseY: 0
  }

  constructor(canvas: HTMLCanvasElement) {
    super()
    this.canvas = canvas
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      throw new Error('Failed to get 2D canvas context')
    }
    this.ctx = ctx
    
    // Set up canvas dimensions
    this.resize()
    window.addEventListener('resize', () => this.resize())
    
    // Set up 3D camera controls
    this.setupCameraControls()
  }

  private resize() {
    const rect = this.canvas.getBoundingClientRect()
    
    // Simple resize without DPR scaling for now
    this.canvas.width = rect.width
    this.canvas.height = rect.height
    
    this.canvas.style.width = rect.width + 'px'
    this.canvas.style.height = rect.height + 'px'
    
  }

  private setupCameraControls() {
    // Mouse events for 3D camera orbit controls
    this.canvas.addEventListener('mousedown', (e) => {
      this.camera3D.isDragging = true
      this.camera3D.lastMouseX = e.clientX
      this.camera3D.lastMouseY = e.clientY
      this.canvas.style.cursor = 'grabbing'
    })

    this.canvas.addEventListener('mousemove', (e) => {
      if (!this.camera3D.isDragging) return

      const deltaX = e.clientX - this.camera3D.lastMouseX
      const deltaY = e.clientY - this.camera3D.lastMouseY

      // Update camera angles
      this.camera3D.theta += deltaX * 0.01
      
      // Only allow vertical rotation if not locked
      if (!this.camera3D.lockVertical) {
        this.camera3D.phi = Math.max(-Math.PI/2 + 0.1, Math.min(Math.PI/2 - 0.1, this.camera3D.phi + deltaY * 0.01))
      }

      this.camera3D.lastMouseX = e.clientX
      this.camera3D.lastMouseY = e.clientY

      // Update all 3D objects with new camera position
      this.update3DObjects()
      
      // Force a render if not animating
      if (!this.isPlaying) {
        this.forceRender()
      }
    })

    this.canvas.addEventListener('mouseup', () => {
      this.camera3D.isDragging = false
      this.canvas.style.cursor = 'grab'
    })

    this.canvas.addEventListener('mouseleave', () => {
      this.camera3D.isDragging = false
      this.canvas.style.cursor = 'default'
    })

    // Wheel event for zoom
    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault()
      const zoomSpeed = 0.1
      this.camera3D.radius = Math.max(1, Math.min(15, this.camera3D.radius + e.deltaY * zoomSpeed * 0.01))
      
      // Update all 3D objects with new camera position
      this.update3DObjects()
      
      // Force a render if not animating
      if (!this.isPlaying) {
        this.forceRender()
      }
    })

    // Set default cursor
    this.canvas.style.cursor = 'grab'
  }

  private update3DObjects() {
    // Calculate camera position from spherical coordinates
    // For Z-axis rotation: theta rotates around Z-axis, phi is elevation from XY plane
    const cosTheta = Math.cos(this.camera3D.theta)
    const sinTheta = Math.sin(this.camera3D.theta)
    const cosPhi = Math.cos(this.camera3D.phi)
    const sinPhi = Math.sin(this.camera3D.phi)
    
    const x = this.camera3D.radius * cosTheta * cosPhi
    const y = this.camera3D.radius * sinTheta * cosPhi
    const z = this.camera3D.radius * sinPhi

    const cameraPosition: Point3D = { x, y, z }

    // Update camera for all 3D objects that support it
    this.objects.forEach(obj => {
      if ('setCameraPosition' in obj && typeof obj.setCameraPosition === 'function') {
        (obj as any).setCameraPosition(cameraPosition)
      }
      if ('orbitCamera' in obj && typeof obj.orbitCamera === 'function') {
        (obj as any).orbitCamera(this.camera3D.theta, this.camera3D.phi, this.camera3D.radius)
      }
    })
  }

  private forceRender() {
    this.clear()
    this.render()
  }

  add(...objects: VividObject[]) {
    objects.forEach(obj => {
      this.objects.add(obj)
      // Initialize 3D objects with current camera position
      if ('setCameraPosition' in obj && typeof obj.setCameraPosition === 'function') {
        const cosTheta = Math.cos(this.camera3D.theta)
        const sinTheta = Math.sin(this.camera3D.theta)
        const cosPhi = Math.cos(this.camera3D.phi)
        const sinPhi = Math.sin(this.camera3D.phi)
        
        const x = this.camera3D.radius * cosTheta * cosPhi
        const y = this.camera3D.radius * sinTheta * cosPhi
        const z = this.camera3D.radius * sinPhi
        ;(obj as any).setCameraPosition({ x, y, z })
      }
      if ('orbitCamera' in obj && typeof obj.orbitCamera === 'function') {
        ;(obj as any).orbitCamera(this.camera3D.theta, this.camera3D.phi, this.camera3D.radius)
      }
      this.emit('objectAdded', obj)
    })
    return this
  }

  remove(...objects: VividObject[]) {
    objects.forEach(obj => {
      this.objects.delete(obj)
      this.emit('objectRemoved', obj)
    })
    return this
  }

  play(...animations: Animation[]): Promise<void> {
    return new Promise(resolve => {
      this.timeline.add(...animations)
      
      if (!this.isPlaying) {
        this.isPlaying = true
        this.startRenderLoop()
      }

      // Resolve when all current animations complete
      const checkComplete = () => {
        const allCompleted = animations.every(anim => anim.completed)
        
        if (allCompleted) {
          resolve()
        } else {
          setTimeout(checkComplete, 16) // Check every frame
        }
      }
      
      // Wait a bit before first check to ensure animation is set up
      setTimeout(checkComplete, 16)
    })
  }

  wait(seconds: number): Promise<void> {
    return new Promise(resolve => {
      setTimeout(resolve, seconds * 1000)
    })
  }

  private startRenderLoop() {
    if (this.animationId) return


    const render = (currentTime: number) => {
      const deltaTime = currentTime - this.lastTime
      this.lastTime = currentTime


      // Update timeline and animations
      this.timeline.update(deltaTime / 1000) // Convert to seconds

      // Update all objects
      this.objects.forEach(obj => obj.update(deltaTime / 1000))
      
      // Update all updaters
      this.updaterManager.update(deltaTime / 1000)

      // Clear and render
      this.clear()
      this.render()

      // Continue only if there are active animations or updaters
      if (this.timeline.hasActiveAnimations() || this.updaterManager.getActiveCount() > 0) {
        this.animationId = requestAnimationFrame(render)
      } else {
        this.isPlaying = false
        this.animationId = null
      }
    }

    this.animationId = requestAnimationFrame(render)
  }

  private clear() {
    // First restore any existing transformation
    this.ctx.setTransform(1, 0, 0, 1, 0, 0)
    
    // Clear the entire canvas
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
    
    // Set coordinate system with origin at center
    this.ctx.save()
    
    // Use canvas dimensions directly (since we removed DPR scaling)
    const centerX = this.canvas.width / 2
    const centerY = this.canvas.height / 2
    
    
    this.ctx.translate(centerX, centerY)
    this.ctx.scale(1, -1) // Flip Y axis for mathematical coordinates
  }

  private render() {
    // Render all objects
    this.objects.forEach(obj => {
      if (obj.visible) {
        this.ctx.save()
        obj.render(this.ctx)
        this.ctx.restore()
      }
    })
    
    this.ctx.restore()
    this.emit('rendered')
  }

  pause() {
    this.isPlaying = false
  }

  resume() {
    if (!this.isPlaying) {
      this.isPlaying = true
      this.startRenderLoop()
    }
  }

  stop() {
    this.isPlaying = false
    if (this.animationId) {
      cancelAnimationFrame(this.animationId)
      this.animationId = null
    }
    this.timeline.clear()
  }

  getTimeline() {
    return this.timeline
  }

  // Manim-like construction method
  construct() {
    // Override in subclasses
  }

  // 3D Camera control methods
  setCameraAngles(theta: number, phi: number, radius?: number) {
    this.camera3D.theta = theta
    this.camera3D.phi = Math.max(-Math.PI/2 + 0.1, Math.min(Math.PI/2 - 0.1, phi))
    if (radius !== undefined) {
      this.camera3D.radius = Math.max(1, Math.min(15, radius))
    }
    this.update3DObjects()
    if (!this.isPlaying) {
      this.forceRender()
    }
    return this
  }

  getCameraAngles() {
    return {
      theta: this.camera3D.theta,
      phi: this.camera3D.phi,
      radius: this.camera3D.radius
    }
  }

  resetCamera() {
    this.setCameraAngles(Math.PI / 4, Math.PI / 4, 5) // Larger positive phi for better side view
    return this
  }

  // Camera locking controls
  lockVerticalRotation(locked: boolean = true) {
    this.camera3D.lockVertical = locked
    return this
  }

  isVerticalRotationLocked() {
    return this.camera3D.lockVertical
  }

  toggleVerticalLock() {
    this.camera3D.lockVertical = !this.camera3D.lockVertical
    return this
  }

  // Updater management methods
  addUpdater(updateFn: UpdaterFunction, options: UpdaterOptions = {}) {
    const updater = this.updaterManager.add(updateFn, options)
    
    // Start render loop if not already running
    if (!this.isPlaying && this.updaterManager.getActiveCount() > 0) {
      this.isPlaying = true
      this.startRenderLoop()
    }
    
    return updater
  }

  removeUpdater(updater: any) {
    this.updaterManager.remove(updater)
    return this
  }

  clearUpdaters() {
    this.updaterManager.clear()
    return this
  }

  // Always redraw functionality
  alwaysRedraw(updateFn: UpdaterFunction) {
    return this.addUpdater(updateFn, { priority: 1000 })
  }
}