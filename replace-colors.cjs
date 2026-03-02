const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const replacements = {
  'bg-black': 'bg-bg-base',
  'bg-zinc-900': 'bg-bg-surface',
  'bg-zinc-950': 'bg-bg-surface-dark',
  'border-zinc-900': 'border-border-base',
  'border-zinc-800': 'border-border-base',
  'border-zinc-700': 'border-border-base',
  'text-zinc-100': 'text-text-primary',
  'text-zinc-200': 'text-text-primary',
  'text-zinc-300': 'text-text-secondary',
  'text-zinc-400': 'text-text-secondary',
  'text-zinc-500': 'text-text-tertiary',
  'text-zinc-600': 'text-text-tertiary',
  'hover:bg-zinc-800': 'hover:bg-bg-surface-dark',
  'hover:bg-zinc-700': 'hover:bg-bg-surface-dark',
  'hover:text-zinc-100': 'hover:text-text-primary',
  'hover:text-zinc-300': 'hover:text-text-secondary',
  'placeholder:text-zinc-600': 'placeholder:text-text-tertiary'
};

for (const [key, value] of Object.entries(replacements)) {
  const regex = new RegExp(key, 'g');
  content = content.replace(regex, value);
}

fs.writeFileSync('src/App.tsx', content);
console.log('Done replacing colors in App.tsx');
