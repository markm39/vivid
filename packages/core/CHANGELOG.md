# Changelog

## [0.2.0] - 2025-08-20

### Added
- **Scale2D Architecture**: Independent X/Y scaling support for all objects
- **Enhanced Coordinate System**: `maintainAspectRatio` option in Axes class
- **Comprehensive API**: All 17 VividObject classes support new scaling system
- **Mathematical Examples**: Lorenz Attractor, Julia Set Fractal, Fourier Epicycles
- **Improved MathText**: Better LaTeX rendering with KaTeX integration
- **Complete API Documentation**: Comprehensive documentation for all classes and methods

### Changed
- **Breaking**: Updated all VividObject classes to use Scale2D instead of uniform scaling
- **Axes**: Enhanced with width/height options and flexible scaling modes
- **Coordinate Systems**: Improved transform hierarchy and world coordinate mapping
- **Function Plotting**: Enhanced with better parametric curve support

### Fixed
- **Color Handling**: Improved HSL to RGB conversion in mathematical visualizations
- **LaTeX Rendering**: Fixed fraction display issues in MathText
- **Transform Calculations**: More accurate coordinate system transformations

### Technical
- Updated TypeScript interfaces for Scale2D support
- Enhanced CoordinateSystemUtils with Scale2D methods
- Improved rendering pipeline for non-uniform scaling
- Better error handling in mathematical function evaluation

## [0.1.0] - 2025-08-18

### Added
- Initial release of Vivid animation library
- Core VividObject classes: Circle, Rectangle, Line, Text, MathText
- Coordinate systems: Axes, NumberLine
- Mathematical plotting: FunctionPlot, Matrix, Graph
- 3D support: Vector3D, Surface3D, Axes3D
- Animation system foundation
- TypeScript support with full type definitions