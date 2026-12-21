// All themes the site offers. The value is the class set on <html>.
export const THEMES = [
  { value: 'dark', label: 'Dark', swatch: '#ffa500' },
  { value: 'light', label: 'Light', swatch: '#f5f5f5' },
  { value: 'high-contrast', label: 'High contrast', swatch: '#ffff00' },
  { value: 'ocean', label: 'Ocean', swatch: '#22d3ee' },
  { value: 'forest', label: 'Forest', swatch: '#4ade80' },
  { value: 'sunset', label: 'Sunset', swatch: '#f472b6' },
  { value: 'violet', label: 'Violet', swatch: '#a78bfa' },
] as const;

export const THEME_VALUES: string[] = THEMES.map((theme) => theme.value);
