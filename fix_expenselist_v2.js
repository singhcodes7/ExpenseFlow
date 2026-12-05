const fs = require('fs');
const path = 'C:/EXPENSE TRACKER APP/frontend/src/components/EXPENSE LIST/Expenselist.jsx';
const content = fs.readFileSync(path, 'utf8');
const lines = content.split('\n');

console.log('Line 50:', JSON.stringify(lines[49]));

// The problematic pattern is: /\"/g
// We need to change it to: /"/g
// In the file it appears as: /\\"/g

const fixedLine = lines[49].replace(/\/\\\\\\"/g, '/"/g');
console.log('Fixed line:', JSON.stringify(fixedLine));

lines[49] = fixedLine;

fs.writeFileSync(path, lines.join('\n'), 'utf8');
console.log('Fixed!');