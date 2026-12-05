const fs = require('fs');

// Read the file
let content = fs.readFileSync('C:/EXPENSE TRACKER APP/frontend/src/components/EXPENSE LIST/Expenselist.jsx', 'utf8');

// Replace the incorrect regex pattern
content = content.replace(
  '.replace(/\\"/g, \'""\')',
  '.replace(/"/g, \'""\')'
);

// Write the file back
fs.writeFileSync('C:/EXPENSE TRACKER APP/frontend/src/components/EXPENSE LIST/Expenselist.jsx', content);

console.log('CSV regex fixed in Expenselist.jsx');