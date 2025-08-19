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
  update(deltaTime: number): void
  render(ctx: CanvasRenderingContext2D): void
  getBounds(): { min: Point2D; max: Point2D }
}

export interface Animation {
  id: string
  target: VividObject
  duration: number
  easing: EasingFunction
  progress: number
  completed: boolean
  update(deltaTime: number): void
  apply(): void
}