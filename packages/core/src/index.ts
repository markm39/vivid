// Core Vivid exports

// Scene and Timeline
export { Scene } from './Scene.js'
export { Timeline } from './Timeline.js'

// Objects
export { Circle } from './objects/Circle.js'
export { Text, MathSymbols } from './objects/Text.js'
export { Rectangle } from './objects/Rectangle.js'
export { Line } from './objects/Line.js'
export { Axes } from './objects/Axes.js'
export { Axes3D } from './objects/Axes3D.js'
export { FunctionPlot, MathFunctions } from './objects/FunctionPlot.js'
export { Vector3D } from './objects/Vector3D.js'
export { PolygonFromPoints } from './objects/PolygonFromPoints.js'
export { Surface3D } from './objects/Surface3D.js'

// Animations  
export { Create } from './animations/Create.js'
export { FadeIn } from './animations/FadeIn.js'
export { FadeOut } from './animations/FadeOut.js'
export { Transform, Transforms, EasingFunctions } from './animations/Transform.js'

// Types
export type * from './types.js'
export type { FunctionType, ParametricFunction } from './objects/FunctionPlot.js'

// Utils and constants
export { 
  generateId, 
  ORIGIN, UP, DOWN, LEFT, RIGHT,
  PI, TAU, DEGREES,
  ease,
  lerp, lerpPoint
} from './utils.js'