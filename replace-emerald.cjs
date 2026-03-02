const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');
content = content.replace(/emerald/g, 'accent');
fs.writeFileSync('src/App.tsx', content);
console.log('Done replacing emerald with accent');
