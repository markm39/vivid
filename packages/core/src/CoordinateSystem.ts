import type { VividObject, Transform2D, Point2D, Scale2D } from './types.js'

/**
 * Utility class for handling coordinate system transformations
 */
export class CoordinateSystemUtils {
  /**
   * Combine two transforms (apply coordinateSystemTransform, then localTransform)
   */
  static combineTransforms(localTransform: Transform2D, coordinateSystemTransform: Transform2D): Transform2D {
    return {
      translate: {
        x: localTransform.translate.x + coordinateSystemTransform.translate.x,
        y: localTransform.translate.y + coordinateSystemTransform.translate.y
      },
      scale: {
        x: localTransform.scale.x * coordinateSystemTransform.scale.x,
        y: localTransform.scale.y * coordinateSystemTransform.scale.y
      },
      rotate: localTransform.rotate + coordinateSystemTransform.rotate
    }
  }

  /**
   * Get the world transform for an object, combining its local transform with its coordinate system
   */
  static getWorldTransform(object: VividObject): Transform2D {
    if (!object.coordinateSystem) {
      return object.transform
    }
    
    return CoordinateSystemUtils.combineTransforms(object.transform, object.coordinateSystem.transform)
  }

  /**
   * Apply a transform to the canvas context
   */
  static applyTransformToContext(ctx: CanvasRenderingContext2D, transform: Transform2D, scale: number = 80): void {
    ctx.translate(transform.translate.x * scale, transform.translate.y * scale)
    ctx.scale(transform.scale.x, transform.scale.y)
    ctx.rotate(transform.rotate)
  }

  /**
   * Apply a transform to the canvas context with separate X/Y scaling
   */
  static applyTransformToContextWithScale2D(ctx: CanvasRenderingContext2D, transform: Transform2D, scale: Scale2D): void {
    ctx.translate(transform.translate.x * scale.x, transform.translate.y * scale.y)
    ctx.scale(transform.scale.x, transform.scale.y)
    ctx.rotate(transform.rotate)
  }

  /**
   * Get the scale factor from a coordinate system (if it's an Axes object)
   */
  static getScaleFromCoordinateSystem(coordinateSystem: VividObject): number {
    // Check for width/height-based scaling FIRST (same priority as Axes.render())
    if ('width' in coordinateSystem && 'height' in coordinateSystem && 
        'xMin' in coordinateSystem && 'xMax' in coordinateSystem &&
        'yMin' in coordinateSystem && 'yMax' in coordinateSystem) {
      const axes = coordinateSystem as any
      if (axes.width && axes.height) {
        const xRange = axes.xMax - axes.xMin
        const yRange = axes.yMax - axes.yMin
        const scaleX = axes.width / xRange
        const scaleY = axes.height / yRange
        return Math.min(scaleX, scaleY)
      }
    }
    
    // Fall back to pixelsPerUnit if no width/height
    if ('pixelsPerUnit' in coordinateSystem && typeof (coordinateSystem as any).pixelsPerUnit === 'number') {
      return (coordinateSystem as any).pixelsPerUnit
    }
    
    // Default scale if no coordinate system scale info
    return 80
  }

  /**
   * Get the effective scale for an object (from its coordinate system or default)
   */
  static getEffectiveScale(object: VividObject): number {
    if (!object.coordinateSystem) {
      return 80 // Default scale
    }
    
    return CoordinateSystemUtils.getScaleFromCoordinateSystem(object.coordinateSystem)
  }

  /**
   * Get Scale2D from a coordinate system (if it's an Axes object)
   */
  static getScale2DFromCoordinateSystem(coordinateSystem: VividObject): Scale2D {
    // Check for width/height-based scaling FIRST (same priority as Axes.render())
    if ('width' in coordinateSystem && 'height' in coordinateSystem && 
        'xMin' in coordinateSystem && 'xMax' in coordinateSystem &&
        'yMin' in coordinateSystem && 'yMax' in coordinateSystem) {
      const axes = coordinateSystem as any
      if (axes.width && axes.height) {
        const xRange = axes.xMax - axes.xMin
        const yRange = axes.yMax - axes.yMin
        const scaleX = axes.width / xRange
        const scaleY = axes.height / yRange
        
        // Check if aspect ratio should be maintained
        if ('maintainAspectRatio' in axes && axes.maintainAspectRatio === false) {
          return { x: scaleX, y: scaleY } // Use separate scales
        } else {
          // Maintain aspect ratio (default behavior)
          const scale = Math.min(scaleX, scaleY)
          return { x: scale, y: scale }
        }
      }
    }
    
    // Fall back to pixelsPerUnit if no width/height
    const scale = ('pixelsPerUnit' in coordinateSystem && typeof (coordinateSystem as any).pixelsPerUnit === 'number') 
      ? (coordinateSystem as any).pixelsPerUnit 
      : 80
    
    return { x: scale, y: scale }
  }

  /**
   * Get the effective Scale2D for an object (from its coordinate system or default)
   */
  static getEffectiveScale2D(object: VividObject): Scale2D {
    if (!object.coordinateSystem) {
      return { x: 80, y: 80 } // Default scale
    }
    
    return CoordinateSystemUtils.getScale2DFromCoordinateSystem(object.coordinateSystem)
  }

  /**
   * Convert coordinates from object space to world space
   */
  static objectToWorld(point: Point2D, object: VividObject): Point2D {
    const worldTransform = CoordinateSystemUtils.getWorldTransform(object)
    
    // Apply scale first, then rotation, then translation
    const scaledX = point.x * worldTransform.scale.x
    const scaledY = point.y * worldTransform.scale.y
    
    const cos = Math.cos(worldTransform.rotate)
    const sin = Math.sin(worldTransform.rotate)
    
    const rotatedX = scaledX * cos - scaledY * sin
    const rotatedY = scaledX * sin + scaledY * cos
    
    return {
      x: rotatedX + worldTransform.translate.x,
      y: rotatedY + worldTransform.translate.y
    }
  }
}

/**
 * Mixin to add coordinate system functionality to any VividObject
 */
export function withCoordinateSystem<T extends VividObject>(object: T): T & {
  setCoordinateSystem(axes: VividObject): T
  getWorldTransform(): Transform2D
} {
  return Object.assign(object, {
    setCoordinateSystem(axes: VividObject): T {
      object.coordinateSystem = axes
      return object
    },
    
    getWorldTransform(): Transform2D {
      return CoordinateSystemUtils.getWorldTransform(object)
    }
  })
}