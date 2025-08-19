// Utility functions for Vivid

export function generateId(): string {
  return Math.random().toString(36).substr(2, 9)
}

export const ORIGIN = { x: 0, y: 0 }
export const UP = { x: 0, y: 1 }
export const DOWN = { x: 0, y: -1 }
export const LEFT = { x: -1, y: 0 }
export const RIGHT = { x: 1, y: 0 }

export const PI = Math.PI
export const TAU = Math.PI * 2
export const DEGREES = Math.PI / 180

// Easing functions
export const ease = {
  linear: (t: number) => t,
  easeInOut: (t: number) => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
  easeIn: (t: number) => t * t,
  easeOut: (t: number) => t * (2 - t),
  bounce: (t: number) => {
    if (t < 1 / 2.75) {
      return 7.5625 * t * t
    } else if (t < 2 / 2.75) {
      return 7.5625 * (t -= 1.5 / 2.75) * t + 0.75
    } else if (t < 2.5 / 2.75) {
      return 7.5625 * (t -= 2.25 / 2.75) * t + 0.9375
    } else {
      return 7.5625 * (t -= 2.625 / 2.75) * t + 0.984375
    }
  }
}

export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t
}

export function lerpPoint(start: { x: number; y: number }, end: { x: number; y: number }, t: number) {
  return {
    x: lerp(start.x, end.x, t),
    y: lerp(start.y, end.y, t)
  }
}