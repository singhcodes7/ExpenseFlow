const fs = require('fs');
const path = 'C:/EXPENSE TRACKER APP/frontend/src/components/EXPENSE LIST/Expenselist.jsx';
let content = fs.readFileSync(path, 'utf8');
content = content.replace(/replace\(\/\\\\"\/g/g, 'replace(/"/g');
fs.writeFileSync(path, content);
console.log('Fixed Expenselist.jsx');