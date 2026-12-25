// Turns the design tokens exported from Figma (../tokens.json) into typed code.
// Run "npm run tokens" after a new export. CI runs it with --check.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('../../tokens.json', import.meta.url));
const target = fileURLToPath(new URL('../src/design/tokens.ts', import.meta.url));
const t = JSON.parse(readFileSync(source, 'utf8'));

// "Surface/Warning - Hover" becomes "surfaceWarningHover"
const camel = (name) =>
  name
    .replace(/[^A-Za-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .map((w, i) => (i ? w[0].toUpperCase() + w.slice(1) : w[0].toLowerCase() + w.slice(1)))
    .join('');
const colors = (set) =>
  Object.entries(set)
    .map(([k, v]) => `  ${camel(k)}: '${v}',`)
    .join('\n');
const flat = (o, prefix) =>
  Object.entries(o)
    .map(([k, v]) => `  ${prefix}${k}: ${v},`)
    .join('\n');

const out = `// Made by scripts/tokens.mjs from ../tokens.json. Do not edit by hand.
export const lightColors = {
${colors(t.color.light)}
};

export type Colors = typeof lightColors;
export type ColorName = keyof Colors;

export const darkColors: Colors = {
${colors(t.color.dark)}
};

export const space = {
${flat(t.spacing, 's')}
} as const;

export const radius = {
${flat(Object.fromEntries(Object.entries(t.radius).filter(([k]) => k !== 'full')), 'r')}
  full: 9999,
} as const;
`;

if (process.argv.includes('--check')) {
  if (readFileSync(target, 'utf8') !== out) {
    console.error('src/design/tokens.ts is out of date. Run: npm run tokens');
    process.exit(1);
  }
  console.log('Tokens match the Figma export.');
} else {
  writeFileSync(target, out);
  console.log('Wrote src/design/tokens.ts');
}
