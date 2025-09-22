# Polygon Generator

An interactive web tool for generating polygons with customizable connecting lines. Perfect for creating geometric patterns and importing into vector graphics software like Adobe Illustrator.

## Features

- **Variable Polygon Sides**: Create polygons with 3-20 sides
- **Interactive Controls**: Real-time adjustment of size, line width, and point size
- **Layer Management**: Individual control over polygon outline, points, numbers, and all connecting lines
- **Line-by-Line Control**: Each connecting line can be toggled on/off individually
- **SVG Export**: Download high-quality vector files ready for Illustrator
- **Responsive Design**: Clean, modern interface that works on all devices

## Live Demo

Open `index.html` in your web browser to start using the tool.

## Usage

### Basic Controls
- **Polygon Sides**: Set the number of polygon vertices (3-20)
- **Polygon Size**: Adjust the radius of the polygon
- **Line Width**: Control thickness of all lines
- **Point Size**: Adjust the size of vertex markers

### Visibility Controls
- **Show Polygon**: Toggle the polygon outline
- **Show Points**: Toggle vertex markers
- **Show Numbers**: Toggle point number labels
- **Show Lines**: Toggle all connecting lines

### Layer Management
Each element can be controlled individually:
- **Polygon Layer**: The outer polygon outline
- **Points Layer**: All vertex markers and numbers
- **Individual Lines**: Each connection labeled as "01-04", "02-07", etc.

### Bulk Controls
- **Show All Layers**: Make everything visible
- **Hide All Layers**: Hide everything
- **Show All Lines**: Show all connecting lines
- **Hide All Lines**: Hide all connecting lines

## Technical Details

### File Structure
```
polygon-generator/
├── index.html          # Main HTML interface
├── polygon-generator.js # JavaScript logic
└── README.md           # This documentation
```

### SVG Output
- High-quality vector graphics
- Each line on a separate layer (when imported to Illustrator)
- Descriptive layer names (e.g., "Line 01-04")
- Scalable without quality loss

### Browser Compatibility
- Modern browsers with SVG support
- Chrome, Firefox, Safari, Edge
- Mobile browsers supported

## Use Cases

- **Geometric Art**: Create complex geometric patterns
- **Educational**: Visualize polygon properties and relationships
- **Design Work**: Generate base patterns for further design work
- **Mathematical Visualization**: Explore polygon geometry interactively

## Import to Adobe Illustrator

1. Generate your desired polygon configuration
2. Use layer controls to show only the elements you want
3. Click "Download SVG"
4. Import the SVG file into Illustrator
5. Each line will appear on its own layer for easy manipulation

## Development

The tool is built with vanilla HTML, CSS, and JavaScript for maximum compatibility and easy modification.

### Key Functions
- `generatePolygon()`: Main generation function
- `calculatePolygonPoints()`: Computes vertex positions
- `updateLayerList()`: Manages layer control interface
- `downloadSVG()`: Handles SVG export

## License

Open source - feel free to use and modify as needed.

## Contributing

This is part of the [webtools](https://github.com/themaka/webtools) project. Contributions welcome!