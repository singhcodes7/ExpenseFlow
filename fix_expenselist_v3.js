const fs = require('fs');
const path = 'C:/EXPENSE TRACKER APP/frontend/src/components/EXPENSE LIST/Expenselist.jsx';
let content = fs.readFileSync(path, 'utf8');

// The current pattern has an unnecessary escape: /\"/g
// We need to change it to: /"/g
// In the file it appears as the literal characters: /\"/g
content = content.replace(/\/"\/g/g, '/"/g');

fs.writeFileSync(path, content, 'utf8');
console.log('Fixed!');