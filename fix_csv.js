const fs = require('fs');
const path = 'C:\\EXPENSE TRACKER APP\\frontend\\src\\components\\EXPENSE LIST\\Expenselist.jsx';
let content = fs.readFileSync(path, 'utf8');

// Replace the incorrect regex pattern
content = content.replace(/\\.replace\\(\/\\\\\\\\\\"\\/g/, '.replace(/\"/g');

fs.writeFileSync(path, content);
console.log('File updated successfully');