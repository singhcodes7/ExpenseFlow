const fs = require('fs');
const path = 'C:/EXPENSE TRACKER APP/frontend/src/components/EXPENSE LIST/Expenselist.jsx';
const content = fs.readFileSync(path, 'utf8');
const lines = content.split('\n');

console.log('Before fix:');
console.log(lines[49]);

// The line should change from:
// .map((value) => `"${String(value ?? "").replace(/\"/g, '""')}"`)
// To:
// .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)

// Replace the specific sequence
// We need to find /\"/g and replace with /"/g
// The backslash is ASCII 92, in the string it appears as \

// Let's do it character by character
const line = lines[49];
let newLine = '';
for (let i = 0; i < line.length; i++) {
    // If we find / followed by backslash followed by " followed by /
    if (i < line.length - 3 && line[i] === '/' && line[i+1] === '\\' && line[i+2] === '"' && line[i+3] === '/') {
        newLine += '/"/';
        i += 3; // skip the backslash and the "
    } else {
        newLine += line[i];
    }
}

console.log('After fix:');
console.log(newLine);

lines[49] = newLine;

fs.writeFileSync(path, lines.join('\n'), 'utf8');
console.log('File updated successfully');