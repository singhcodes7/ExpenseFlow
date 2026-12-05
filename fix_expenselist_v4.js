const fs = require('fs');
const path = 'C:/EXPENSE TRACKER APP/frontend/src/components/EXPENSE LIST/Expenselist.jsx';
let content = fs.readFileSync(path, 'utf8');

// The current pattern has: /\"/g (hex: 2f 5c 22 2f 67)
// We need to change it to: /"/g (hex: 2f 22 2f 67)
// So we need to remove the backslash (5c)

// Replace the specific sequence
content = content.replace(/\/"\/g/g, '/"/g');

fs.writeFileSync(path, content, 'utf8');
console.log('Fixed!');

// Verify
const newContent = fs.readFileSync(path, 'utf8');
const lines = newContent.split('\n');
const line50 = lines[49];
const match = line50.match(/\/.*\/g/);
if (match) {
    console.log('New regex:', match[0]);
}