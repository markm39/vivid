// Core types for Vivid animation system

export interface Point2D {
  x: number
  y: number
}

export interface Point3D extends Point2D {
  z: number
}

export interface Color {
  r: number
  g: number
  b: number
  a?: number
}

export interface Scale2D {
  x: number
  y: number
}

export interface Transform2D {
  translate: Point2D
  scale: Point2D
  rotate: number
}

export interface Transform3D {
  translate: Point3D
  scale: Point3D
  rotate: Point3D // Euler angles (x, y, z rotations)
}

export interface Camera3D {
  position: Point3D
  target: Point3D
  up: Point3D
  fov: number // Field of view in degrees
  near: number
  far: number
}

export interface AnimationOptions {
  duration?: number
  easing?: EasingFunction
  delay?: number
}

export type EasingFunction = (t: number) => number

export interface VividObject {
  id: string
  transform: Transform2D
  color: Color
  visible: boolean
  coordinateSystem?: VividObject  // Optional reference to coordinate system (like Axes)
  update(deltaTime: number): void
  render(ctx: CanvasRenderingContext2D): void
  getBounds(): { min: Point2D; max: Point2D }
  
  // Methods for coordinate system association
  setCoordinateSystem?(axes: VividObject): this
  getWorldTransform?(): Transform2D  // Get combined transform including coordinate system
}

export interface Animation {
  id: string
  duration: number
  completed: boolean
  start?(): void
  update(deltaTime: number): void
  render?(ctx: CanvasRenderingContext2D): void
  reset?(): void
}