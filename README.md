# XSLT to Mapping Sheet Converter

A modern, single-page React application that converts XSLT files into downloadable mapping sheets (CSV or XLSX format). Built with Material UI for a responsive and visually appealing interface.

## Features

- **Dual Input Methods**: Upload XSLT files or paste content directly
- **File Format Support**: Accepts .xsl, .xslt, and .xml files
- **Advanced Code Editor**: Syntax-highlighted XSLT editor with autocomplete
- **Intelligent Parsing**: Extracts various XSLT mapping patterns including:
  - Template matches
  - Value selections
  - For-each loops
  - Variable definitions
  - Element and attribute creations
  - Conditional mappings
  - Function calls
- **Multiple Export Formats**: Download as CSV or XLSX
- **Modern UI**: Material UI components with responsive design
- **Real-time Feedback**: Progress indicators and detailed error messages

## Getting Started

### Prerequisites

- Node.js (version 14 or higher)
- npm or yarn

### Installation

1. Clone or download the project
2. Navigate to the project directory:
   ```bash
   cd XSLTtoMapping
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Start the development server:
   ```bash
   npm start
   ```

5. Open your browser and visit `http://localhost:3000`

## Usage

1. **Upload Method**: Click "Choose XSLT File" to select a file from your device
2. **Paste Method**: Switch to the "Paste XSLT" tab and paste your XSLT content
3. Click "Extract Mappings" to process the XSLT
4. Download the generated mapping sheet in your preferred format (CSV or XLSX)

## Supported XSLT Elements

The parser extracts mappings from various XSLT constructs:

- `<xsl:template match="...">` - Template matching patterns
- `<xsl:value-of select="...">` - Value selections
- `<xsl:for-each select="...">` - Iteration loops
- `<xsl:variable name="..." select="...">` - Variable definitions
- `<xsl:element name="...">` - Dynamic element creation
- `<xsl:attribute name="...">` - Attribute creation
- `<xsl:if test="...">` - Conditional logic
- `<xsl:choose>/<xsl:when>/<xsl:otherwise>` - Choice blocks
- XSLT functions like `concat()`, `substring()`, etc.

## Generated Mapping Sheet Structure

Each exported mapping sheet contains the following columns:

- **ID**: Sequential identifier
- **Type**: Type of XSLT construct
- **Source**: Source XPath or expression
- **Target**: Target element or variable
- **Condition**: Condition or rule description
- **Description**: Detailed explanation
- **Line**: Approximate line number in source

## Technologies Used

- **React**: Frontend framework
- **Material UI**: Component library and styling
- **React Ace**: Code editor with syntax highlighting
- **XLSX**: Excel file generation
- **FileSaver**: File download functionality

## Project Structure

```
src/
├── App.js                 # Main application component
├── index.js              # Application entry point
└── utils/
    └── xsltParser.js     # XSLT parsing and export logic
```

## Contributing

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is open source and available under the [MIT License](LICENSE).

## Support

For support, please open an issue in the project repository or contact the development team.
