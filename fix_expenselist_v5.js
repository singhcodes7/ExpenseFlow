const fs = require('fs');
const path = 'C:/EXPENSE TRACKER APP/frontend/src/components/EXPENSE LIST/Expenselist.jsx';
const content = fs.readFileSync(path, 'utf8');

// Split into lines
const lines = content.split('\n');

// Find and fix line 50 (index 49)
const line50 = lines[49];
console.log('Before:', line50.substring(line50.indexOf('.map((value)'), line50.indexOf('.map((value)') + 60));

// Replace the specific sequence of characters
// We're looking for: /\"/g
// We want: /"/g
// The backslash is at position 10 in the .map((value) string

// Find the index of the regex in the line
const regexStart = line50.indexOf('/"');
if (regexStart !== -1) {
    console.log('Found backslash at position:', regexStart + 1);
    // Build new line by removing the backslash
    const before = line50.substring(0, regexStart + 1);
    const after = line50.substring(regexStart + 2); // skip the backslash
    const newLine50 = before + after;
    console.log('After:', newLine50.substring(newLine50.indexOf('.map((value)'), newLine50.indexOf('.map((value)') + 60));
    lines[49] = newLine50;
}

const newContent = lines.join('\n');
fs.writeFileSync(path, newContent, 'utf8');
console.log('File updated');