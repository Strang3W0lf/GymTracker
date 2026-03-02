const fs = require('fs');

const files = [
  'src/App.tsx',
  'src/components/ExerciseCard.tsx',
  'src/components/RestTimer.tsx',
  'src/components/Modal.tsx'
];

const replacements = [
  { regex: /bg-black/g, replacement: 'bg-bg-base' },
  { regex: /text-zinc-100/g, replacement: 'text-text-primary' },
  { regex: /text-zinc-200/g, replacement: 'text-text-primary' },
  { regex: /text-zinc-300/g, replacement: 'text-text-secondary' },
  { regex: /text-zinc-400/g, replacement: 'text-text-secondary' },
  { regex: /text-zinc-500/g, replacement: 'text-text-tertiary' },
  { regex: /text-zinc-600/g, replacement: 'text-text-tertiary' },
  { regex: /bg-zinc-900/g, replacement: 'bg-bg-surface' },
  { regex: /bg-zinc-950/g, replacement: 'bg-bg-surface-dark' },
  { regex: /bg-zinc-800/g, replacement: 'bg-bg-surface-dark' },
  { regex: /border-zinc-800/g, replacement: 'border-border-base' },
  { regex: /border-zinc-700/g, replacement: 'border-border-base' },
  { regex: /border-zinc-900/g, replacement: 'border-border-base' },
  { regex: /ring-zinc-900/g, replacement: 'ring-bg-surface' },
  { regex: /ring-zinc-100/g, replacement: 'ring-text-primary' },
  { regex: /ring-offset-zinc-900/g, replacement: 'ring-offset-bg-surface' },
];

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  replacements.forEach(({ regex, replacement }) => {
    content = content.replace(regex, replacement);
  });
  fs.writeFileSync(file, content);
});
console.log('Done');
