const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const replacements = {
  'bg-zinc-800': 'bg-bg-surface-dark',
  'ring-zinc-100': 'ring-text-primary',
  'ring-offset-zinc-900': 'ring-offset-bg-surface'
};

for (const [key, value] of Object.entries(replacements)) {
  const regex = new RegExp(key, 'g');
  content = content.replace(regex, value);
}

fs.writeFileSync('src/App.tsx', content);
console.log('Done replacing remaining colors in App.tsx');
