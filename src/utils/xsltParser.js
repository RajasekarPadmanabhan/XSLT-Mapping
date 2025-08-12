import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

/**
 * Parse XSLT content and extract mapping conditions
 * @param {string} xsltContent - The XSLT content to parse
 * @returns {Array} Array of mapping objects
 */
export function parseXSLT(xsltContent) {
  const mappings = [];
  
  try {
    // Create a DOM parser
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xsltContent, 'text/xml');
    
    // Check for parsing errors
    const parseError = xmlDoc.querySelector('parsererror');
    if (parseError) {
      throw new Error('Invalid XML/XSLT format');
    }

    // Extract various XSLT mapping patterns
    extractTemplateMatches(xmlDoc, mappings);
    extractValueOfSelections(xmlDoc, mappings);
    extractForEachLoops(xmlDoc, mappings);
    extractVariableDefinitions(xmlDoc, mappings);
    extractElementCreations(xmlDoc, mappings);
    extractAttributeCreations(xmlDoc, mappings);
    extractConditionalMappings(xmlDoc, mappings);
    extractFunctionCalls(xmlDoc, mappings);

  } catch (error) {
    throw new Error(`Failed to parse XSLT: ${error.message}`);
  }

  return mappings;
}

/**
 * Extract template match patterns
 */
function extractTemplateMatches(xmlDoc, mappings) {
  const templates = xmlDoc.querySelectorAll('template[match]');
  templates.forEach((template, index) => {
    const match = template.getAttribute('match');
    const name = template.getAttribute('name') || `template_${index + 1}`;
    
    mappings.push({
      type: 'Template Match',
      source: match,
      target: name,
      condition: `Template matches "${match}"`,
      description: `XSLT template that processes nodes matching "${match}"`,
      line: getLineNumber(template)
    });
  });
}

/**
 * Extract value-of selections
 */
function extractValueOfSelections(xmlDoc, mappings) {
  const valueOfs = xmlDoc.querySelectorAll('value-of[select]');
  valueOfs.forEach((valueOf, index) => {
    const select = valueOf.getAttribute('select');
    const parentElement = getParentElementName(valueOf);
    
    mappings.push({
      type: 'Value Selection',
      source: select,
      target: parentElement || `output_${index + 1}`,
      condition: `Select value from "${select}"`,
      description: `Extract value from XPath expression "${select}"`,
      line: getLineNumber(valueOf)
    });
  });
}

/**
 * Extract for-each loops
 */
function extractForEachLoops(xmlDoc, mappings) {
  const forEaches = xmlDoc.querySelectorAll('for-each[select]');
  forEaches.forEach((forEach, index) => {
    const select = forEach.getAttribute('select');
    const parentElement = getParentElementName(forEach);
    
    mappings.push({
      type: 'For-Each Loop',
      source: select,
      target: parentElement || `iteration_${index + 1}`,
      condition: `Iterate over "${select}"`,
      description: `Loop through each item in "${select}"`,
      line: getLineNumber(forEach)
    });
  });
}

/**
 * Extract variable definitions
 */
function extractVariableDefinitions(xmlDoc, mappings) {
  const variables = xmlDoc.querySelectorAll('variable[name]');
  variables.forEach((variable) => {
    const name = variable.getAttribute('name');
    const select = variable.getAttribute('select');
    const value = variable.textContent?.trim();
    
    mappings.push({
      type: 'Variable Definition',
      source: select || value || 'static value',
      target: `$${name}`,
      condition: select ? `Variable from "${select}"` : 'Static variable assignment',
      description: `Define variable "${name}" with value from ${select || 'static content'}`,
      line: getLineNumber(variable)
    });
  });
}

/**
 * Extract element creations
 */
function extractElementCreations(xmlDoc, mappings) {
  const elements = xmlDoc.querySelectorAll('element[name]');
  elements.forEach((element, index) => {
    const name = element.getAttribute('name');
    const namespace = element.getAttribute('namespace');
    
    mappings.push({
      type: 'Element Creation',
      source: 'dynamic content',
      target: namespace ? `${namespace}:${name}` : name,
      condition: `Create element "${name}"`,
      description: `Generate XML element "${name}"${namespace ? ` in namespace "${namespace}"` : ''}`,
      line: getLineNumber(element)
    });
  });
}

/**
 * Extract attribute creations
 */
function extractAttributeCreations(xmlDoc, mappings) {
  const attributes = xmlDoc.querySelectorAll('attribute[name]');
  attributes.forEach((attribute, index) => {
    const name = attribute.getAttribute('name');
    const select = attribute.getAttribute('select');
    const value = attribute.textContent?.trim();
    const parentElement = getParentElementName(attribute);
    
    mappings.push({
      type: 'Attribute Creation',
      source: select || value || 'dynamic content',
      target: `@${name}`,
      condition: `Set attribute "${name}"`,
      description: `Create attribute "${name}" on ${parentElement || 'element'} with value from ${select || 'content'}`,
      line: getLineNumber(attribute)
    });
  });
}

/**
 * Extract conditional mappings (if/when/choose)
 */
function extractConditionalMappings(xmlDoc, mappings) {
  // Extract xsl:if conditions
  const ifs = xmlDoc.querySelectorAll('if[test]');
  ifs.forEach((ifElement, index) => {
    const test = ifElement.getAttribute('test');
    
    mappings.push({
      type: 'Conditional (if)',
      source: test,
      target: 'conditional_output',
      condition: `If "${test}"`,
      description: `Execute content only when condition "${test}" is true`,
      line: getLineNumber(ifElement)
    });
  });

  // Extract xsl:when conditions
  const whens = xmlDoc.querySelectorAll('when[test]');
  whens.forEach((whenElement, index) => {
    const test = whenElement.getAttribute('test');
    
    mappings.push({
      type: 'Conditional (when)',
      source: test,
      target: 'choice_output',
      condition: `When "${test}"`,
      description: `Execute content when condition "${test}" matches in choose block`,
      line: getLineNumber(whenElement)
    });
  });

  // Extract xsl:choose blocks
  const chooses = xmlDoc.querySelectorAll('choose');
  chooses.forEach((chooseElement, index) => {
    const whenCount = chooseElement.querySelectorAll('when').length;
    const hasOtherwise = chooseElement.querySelector('otherwise') !== null;
    
    mappings.push({
      type: 'Choice Block',
      source: 'multiple conditions',
      target: 'choice_result',
      condition: `Choose from ${whenCount} conditions${hasOtherwise ? ' + otherwise' : ''}`,
      description: `Conditional choice block with ${whenCount} when clauses${hasOtherwise ? ' and default otherwise' : ''}`,
      line: getLineNumber(chooseElement)
    });
  });
}

/**
 * Extract function calls
 */
function extractFunctionCalls(xmlDoc, mappings) {
  // Look for common XSLT functions in select attributes and text content
  const functionsRegex = /(concat|substring|normalize-space|translate|format-number|sum|count|position|last|current|document|key|generate-id|string|number|boolean)\s*\(/g;
  
  const elementsWithSelect = xmlDoc.querySelectorAll('[select]');
  elementsWithSelect.forEach((element) => {
    const select = element.getAttribute('select');
    const matches = select.match(functionsRegex);
    
    if (matches) {
      matches.forEach((match) => {
        const functionName = match.replace(/\s*\($/, '');
        mappings.push({
          type: 'Function Call',
          source: select,
          target: getParentElementName(element) || 'function_result',
          condition: `Call ${functionName}()`,
          description: `Execute XSLT function "${functionName}" with expression "${select}"`,
          line: getLineNumber(element)
        });
      });
    }
  });
}

/**
 * Get the parent element name for context
 */
function getParentElementName(element) {
  let parent = element.parentElement;
  while (parent && parent.nodeName.startsWith('xsl:')) {
    parent = parent.parentElement;
  }
  return parent ? parent.nodeName : null;
}

/**
 * Get approximate line number (simplified)
 */
function getLineNumber(element) {
  // This is a simplified approach - in a real implementation,
  // you might want to use a more sophisticated method to track line numbers
  const allElements = Array.from(element.ownerDocument.querySelectorAll('*'));
  const index = allElements.indexOf(element);
  return Math.floor(index / 3) + 1; // Rough approximation
}

/**
 * Generate mapping sheet in specified format
 * @param {Array} mappingData - Array of mapping objects
 * @param {string} format - 'csv' or 'xlsx'
 * @param {string} filename - Base filename
 */
export function generateMappingSheet(mappingData, format, filename = 'xslt-mapping') {
  // Prepare data for export
  const exportData = mappingData.map((mapping, index) => ({
    'ID': index + 1,
    'Type': mapping.type,
    'Source': mapping.source,
    'Target': mapping.target,
    'Condition': mapping.condition,
    'Description': mapping.description,
    'Line': mapping.line || 'N/A'
  }));

  if (format === 'csv') {
    generateCSV(exportData, filename);
  } else if (format === 'xlsx') {
    generateXLSX(exportData, filename);
  } else {
    throw new Error('Unsupported format. Use "csv" or "xlsx".');
  }
}

/**
 * Generate CSV file
 */
function generateCSV(data, filename) {
  if (data.length === 0) {
    throw new Error('No data to export');
  }

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => 
      headers.map(header => {
        const value = row[header] || '';
        // Escape commas and quotes in CSV
        return `"${value.toString().replace(/"/g, '""')}"`;
      }).join(',')
    )
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  saveAs(blob, `${filename}-mapping.csv`);
}

/**
 * Generate XLSX file
 */
function generateXLSX(data, filename) {
  if (data.length === 0) {
    throw new Error('No data to export');
  }

  // Create a new workbook
  const workbook = XLSX.utils.book_new();
  
  // Convert data to worksheet
  const worksheet = XLSX.utils.json_to_sheet(data);
  
  // Set column widths
  const columnWidths = [
    { wch: 5 },   // ID
    { wch: 20 },  // Type
    { wch: 30 },  // Source
    { wch: 25 },  // Target
    { wch: 35 },  // Condition
    { wch: 50 },  // Description
    { wch: 8 }    // Line
  ];
  worksheet['!cols'] = columnWidths;
  
  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(workbook, worksheet, 'XSLT Mappings');
  
  // Generate buffer
  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  
  // Save file
  const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  saveAs(blob, `${filename}-mapping.xlsx`);
}
