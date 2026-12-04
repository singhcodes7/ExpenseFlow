const fs = require('fs');
const path = 'C:/EXPENSE TRACKER APP/frontend/src/components/EXPENSE LIST/Expenselist.jsx';
let content = fs.readFileSync(path, 'utf8');

// The current pattern is: replace(/\\"/g, '""')
// The issue is the escape before the quote in the regex, which is unnecessary
// We need to change it to: replace(/"/g, '""')
// In the file it appears as the literal characters: /\"/g

// We need to replace the specific sequence of characters
// /\"/g should become /"/g

// Use a more precise replacement
content = content.replace(/\/"\/g/g, '/"/g');

fs.writeFileSync(path, content, 'utf8');
console.log('Done');