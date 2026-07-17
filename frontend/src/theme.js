export const THEMES = [
  { id: 'mocha', name: 'Mocha', swatch: ['#1e1e2e', '#89b4fa', '#94e2d5'] },
  { id: 'ocean', name: 'Ocean', swatch: ['#13293d', '#38bdf8', '#2dd4bf'] },
  { id: 'forest', name: 'Forest', swatch: ['#16261d', '#4ade80', '#a3e635'] },
  { id: 'rose', name: 'Rosé', swatch: ['#2a1922', '#f472b6', '#fb7185'] },
  { id: 'amber', name: 'Amber', swatch: ['#281f10', '#fbbf24', '#fb923c'] },
  { id: 'light', name: 'Light', swatch: ['#ffffff', '#1e66f5', '#40a02b'] },
];

export function applyTheme(theme) {
  const root = document.documentElement;
  if (!theme || theme === 'mocha') {
    root.removeAttribute('data-theme');
  } else {
    root.setAttribute('data-theme', theme);
  }
}
