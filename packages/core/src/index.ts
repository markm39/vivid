// Core Vivid exports

// Scene and Timeline
export { Scene } from './Scene.js'
export { Timeline } from './Timeline.js'

// Objects
export { Circle } from './objects/Circle.js'
export { Text, MathSymbols } from './objects/Text.js'
export { Rectangle } from './objects/Rectangle.js'
export { Line } from './objects/Line.js'
export { Axes, type AxesOptions } from './objects/Axes.js'
export { Axes3D } from './objects/Axes3D.js'
export { FunctionPlot, MathFunctions } from './objects/FunctionPlot.js'
export { Vector3D } from './objects/Vector3D.js'
export { PolygonFromPoints } from './objects/PolygonFromPoints.js'
export { Surface3D } from './objects/Surface3D.js'
export { ParametricSurface3D } from './objects/ParametricSurface3D.js'
export { NumericValue } from './objects/NumericValue.js'
export { HighlightBox, UnderlineBox } from './objects/HighlightBox.js'
export { MathText } from './objects/MathText.js'
export { Matrix, Table } from './objects/Matrix.js'
export { NumberLine, NumberLineMarker } from './objects/NumberLine.js'
export { Graph, Tree } from './objects/Graph.js'
export type { GraphNode, GraphEdge, GraphOptions } from './objects/Graph.js'

// Animations  
export { Create } from './animations/Create.js'
export { FadeIn } from './animations/FadeIn.js'
export { FadeOut } from './animations/FadeOut.js'
export { Transform, Transforms, EasingFunctions } from './animations/Transform.js'
export { Morph } from './animations/Morph.js'
export { DrawText, EraseText } from './animations/DrawText.js'
export { Appear, Disappear } from './animations/Appear.js'
export { ExpandFromCenter, ShrinkToCenter } from './animations/Scale.js'
export { Spin, Orbit, FollowPath, Wave } from './animations/Motion.js'
export { Flash, Emphasize, Circumscribe } from './animations/Highlight.js'
export { AnimationGroup, Sequence, Parallel } from './animations/AnimationGroup.js'

// Updater system
export { Updater, UpdaterManager, UpdaterUtils, addUpdaterToObject } from './Updater.js'
export type { UpdaterFunction, UpdaterCondition, UpdaterOptions } from './Updater.js'

// Types
export type * from './types.js'
export type { FunctionType, ParametricFunction } from './objects/FunctionPlot.js'

// Coordinate system utilities
export { CoordinateSystemUtils, withCoordinateSystem } from './CoordinateSystem.js'

// Utils and constants
export { 
  generateId, 
  ORIGIN, UP, DOWN, LEFT, RIGHT,
  PI, TAU, DEGREES,
  ease,
  lerp, lerpPoint
} from './utils.js'