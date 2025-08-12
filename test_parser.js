const fs = require('fs');
const { parseXSLT } = require('./src/utils/xsltParser');

// Read the sample XSLT file
const xsltContent = fs.readFileSync('./sample1-xslt.xml', 'utf8');

// Parse the XSLT
try {
    const mappings = parseXSLT(xsltContent);
    console.log('Total mappings found:', mappings.length);
    console.log('\nFirst 10 mappings:');
    mappings.slice(0, 10).forEach((mapping, index) => {
        console.log(`${index + 1}. Type: ${mapping.type}`);
        console.log(`   Source: ${mapping.source}`);
        console.log(`   Target: ${mapping.target}`);
        console.log(`   Condition: ${mapping.condition}`);
        console.log(`   Description: ${mapping.description}`);
        console.log('---');
    });
    
    // Save to JSON for easy comparison
    fs.writeFileSync('current_output.json', JSON.stringify(mappings, null, 2));
    console.log('\nOutput saved to current_output.json');
    
} catch (error) {
    console.error('Error parsing XSLT:', error.message);
}
