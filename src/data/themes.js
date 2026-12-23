export const THEMES = [
  {
    id: 'sapphire',
    name: 'Sapphire',
    tagline: 'Crisp White & Royal Blue',
    badge: 'Default',
    swatch: ['#ffffff', '#2563eb', '#60a5fa'],
    themeColor: '#2563eb',
  },
  {
    id: 'sky-glass',
    name: 'Sky Glass',
    tagline: 'Frosted Ice Blue Gradient',
    badge: 'Stylish',
    swatch: ['#e0f2fe', '#0284c7', '#38bdf8'],
    themeColor: '#0284c7',
  },
  {
    id: 'midnight',
    name: 'Midnight',
    tagline: 'Deep Navy & Electric Blue',
    badge: 'Dark',
    swatch: ['#0b132b', '#3b82f6', '#60a5fa'],
    themeColor: '#0b132b',
  },
  {
    id: 'cobalt',
    name: 'Cobalt',
    tagline: 'Pure White & Indigo Blue',
    badge: 'Minimal',
    swatch: ['#f8fafc', '#4f46e5', '#818cf8'],
    themeColor: '#4f46e5',
  },
  {
    id: 'ocean',
    name: 'Ocean Breeze',
    tagline: 'Clean White & Aqua Teal',
    badge: 'Calm',
    swatch: ['#f0fdfa', '#0d9488', '#2dd4bf'],
    themeColor: '#0d9488',
  },
];

export const CATEGORIES = [
  { id: 'personal', label: 'Personal', color: '#2563eb', soft: 'rgba(37, 99, 235, 0.12)' },
  { id: 'work', label: 'Work', color: '#4f46e5', soft: 'rgba(79, 70, 229, 0.12)' },
  { id: 'study', label: 'Study', color: '#0284c7', soft: 'rgba(2, 132, 199, 0.12)' },
  { id: 'errands', label: 'Errands', color: '#0d9488', soft: 'rgba(13, 148, 136, 0.12)' },
  { id: 'health', label: 'Health', color: '#e11d48', soft: 'rgba(225, 29, 72, 0.12)' },
  { id: 'ideas', label: 'Ideas', color: '#7c3aed', soft: 'rgba(124, 58, 237, 0.12)' },
];

export const PRIORITIES = [
  { id: 'high', label: 'High', color: '#e11d48', soft: 'rgba(225, 29, 72, 0.12)', rank: 3 },
  { id: 'medium', label: 'Medium', color: '#d97706', soft: 'rgba(217, 119, 6, 0.14)', rank: 2 },
  { id: 'low', label: 'Low', color: '#2563eb', soft: 'rgba(37, 99, 235, 0.12)', rank: 1 },
];

export function getCategory(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[0];
}

export function getPriority(id) {
  return PRIORITIES.find((p) => p.id === id) || PRIORITIES[1];
}

export function getTheme(id) {
  return THEMES.find((t) => t.id === id) || THEMES[0];
}

export const REPEAT_OPTIONS = [
  { id: 'none', label: 'Once' },
  { id: 'daily', label: 'Daily' },
  { id: 'weekdays', label: 'Weekdays' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
];

export function getRepeatLabel(id) {
  return (REPEAT_OPTIONS.find((r) => r.id === id) || REPEAT_OPTIONS[0]).label;
}
