const fs = require('fs');
const path = 'C:/EXPENSE TRACKER APP/frontend/src/components/EXPENSE LIST/Expenselist.jsx';
const content = fs.readFileSync(path, 'utf8');

// Find line 50
const lines = content.split('\n');
const line50 = lines[49];

// Show the hex representation of the regex part
const match = line50.match(/\/.*\/g/);
if (match) {
    console.log('Found regex:', match[0]);
    console.log('Hex:', match[0].split('').map(c => c.charCodeAt(0).toString(16)).join(' '));
}

// Show character by character
const idx = line50.indexOf('replace(');
const snippet = line50.substring(idx, idx + 50);
console.log('Snippet:', snippet);
for (let i = 0; i < snippet.length; i++) {
    console.log(i, snippet[i], snippet.charCodeAt(i).toString(16));
}