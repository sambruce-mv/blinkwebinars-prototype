export interface TokenData {
  name: string;
  description?: string;
  lightValue?: string;
  darkValue?: string;
}

export interface TokenSection {
  title: string;
  description?: string;
  tokens: TokenData[];
}

export const TOKEN_SECTIONS: TokenSection[] = [
  {
    title: 'Content',
    description: 'Text and icon colors. Use these — never raw palette values — for any typography.',
    tokens: [
      { name: '--content-primary', description: 'Primary text', lightValue: '#000000', darkValue: '#ffffff' },
      { name: '--content-secondary', description: 'Secondary / supporting text', lightValue: '#000000cc', darkValue: '#ffffffe6' },
      { name: '--content-tertiary', description: 'Tertiary / helper text', lightValue: '#000000a3', darkValue: '#ffffffcc' },
      { name: '--content-quaternary', description: 'Disabled / placeholder text', lightValue: '#0000007a', darkValue: '#ffffffa3' },
      { name: '--content-inverse-primary', description: 'Primary text on inverse (dark) surfaces', lightValue: '#ffffff', darkValue: '#000000' },
      { name: '--content-inverse-secondary', description: 'Secondary text on inverse surfaces', lightValue: '#ffffffe6', darkValue: '#000000cc' },
      { name: '--content-brand-primary', description: 'Brand teal — links, labels, active states', lightValue: '#265262', darkValue: '#b2c2c7' },
    ],
  },
  {
    title: 'Background',
    description: 'Page surfaces and fill layers.',
    tokens: [
      { name: '--bg-base', description: 'Root page background', lightValue: '#ffffff', darkValue: '#000000' },
      { name: '--bg-primary', description: 'Primary surface (cards, panels)', lightValue: '#fafafa', darkValue: '#1d1d1d' },
      { name: '--bg-secondary', description: 'Secondary surface (nested panels)', lightValue: '#f5f5f5', darkValue: '#2c2c2c' },
      { name: '--bg-tertiary', description: 'Tertiary surface (hover states, chips)', lightValue: '#e5e5e5', darkValue: '#404040' },
      { name: '--bg-inverse-base', description: 'Inverted root background', lightValue: '#000000', darkValue: '#ffffff' },
      { name: '--bg-brand-faint', description: 'Brand teal faint fill', lightValue: '#f2f5f6', darkValue: '#f2f5f6' },
      { name: '--bg-brand-subtle', description: 'Brand teal subtle fill', lightValue: '#e5ebec', darkValue: '#00141c' },
      { name: '--bg-brand-strong', description: 'Brand teal strong fill (CTA backgrounds)', lightValue: '#001f2a', darkValue: '#001f2a' },
    ],
  },
  {
    title: 'Border',
    description: 'Outline and divider strokes.',
    tokens: [
      { name: '--border-light', description: 'Lightest border (subtle dividers)', lightValue: '#00000014', darkValue: '#ffffff1f' },
      { name: '--border-medium', description: 'Standard border (inputs, cards)', lightValue: '#0000001f', darkValue: '#ffffff29' },
      { name: '--border-strong', description: 'Stronger border (emphasis)', lightValue: '#00000029', darkValue: '#ffffff3d' },
      { name: '--border-solid', description: 'Fully opaque border', lightValue: '#000000', darkValue: '#ffffff' },
      { name: '--border-inverse-light', description: 'Inverse light border', lightValue: '#ffffff1f', darkValue: '#00000014' },
      { name: '--border-brand', description: 'Brand teal border', lightValue: '#738f99', darkValue: '#4d707e' },
      { name: '--border-brand-solid', description: 'Brand teal solid border', lightValue: '#265262', darkValue: '#4d707e' },
    ],
  },
  {
    title: 'Status',
    description: 'Semantic feedback tokens for system states.',
    tokens: [
      { name: '--bg-success', description: 'Success background', lightValue: '#e5f4f4', darkValue: '#000f0f' },
      { name: '--content-success', description: 'Success text / icon', lightValue: '#003c3a', darkValue: '#cceae9' },
      { name: '--border-success', description: 'Success border', lightValue: '#99d5d3', darkValue: '#005a57' },
      { name: '--bg-warning', description: 'Warning background', lightValue: '#fef9ea', darkValue: '#181305' },
      { name: '--content-warning', description: 'Warning text / icon', lightValue: '#614e13', darkValue: '#fae7ac' },
      { name: '--border-warning', description: 'Warning border', lightValue: '#fae7ac', darkValue: '#91741d' },
      { name: '--bg-error', description: 'Error background', lightValue: '#ffeeed', darkValue: '#1a0808' },
      { name: '--content-error', description: 'Error text / icon', lightValue: '#662120', darkValue: '#ffbab9' },
      { name: '--border-error', description: 'Error border', lightValue: '#ffbab9', darkValue: '#993230' },
      { name: '--content-live', description: 'Live / broadcasting indicator', lightValue: '#ff5350', darkValue: '#ff5350' },
    ],
  },
  {
    title: 'Alpha Fills',
    description: 'Transparent fills for overlays, hovers, and tinted surfaces.',
    tokens: [
      { name: '--bg-alpha-faint', description: '4% — hover targets, chips', lightValue: '#0000000a', darkValue: '#ffffff14' },
      { name: '--bg-alpha-subtle', description: '12% — pressed states', lightValue: '#0000001f', darkValue: '#ffffff29' },
      { name: '--bg-alpha-mild', description: '16% — selected surfaces', lightValue: '#00000029', darkValue: '#ffffff3d' },
      { name: '--bg-alpha-moderate', description: '32% — overlays', lightValue: '#00000052', darkValue: '#ffffff7a' },
      { name: '--bg-alpha-strong', description: '48% — heavy overlays', lightValue: '#0000007a', darkValue: '#ffffffa3' },
      { name: '--bg-alpha-heavy', description: '64% — modal scrims', lightValue: '#000000a3', darkValue: '#ffffffcc' },
      { name: '--bg-alpha-intense', description: '90% — full-coverage overlays', lightValue: '#000000e6', darkValue: '#ffffffe6' },
    ],
  },
  {
    title: 'Elevation',
    description: 'Surface elevation and overlay tokens.',
    tokens: [
      { name: '--surface-base', description: 'Base surface', lightValue: '#ffffff', darkValue: '#0a0a0a' },
      { name: '--surface-dim', description: 'Dimmed surface (backgrounds)', lightValue: '#fafafa', darkValue: '#1d1d1d' },
      { name: '--surface-elevated', description: 'Elevated surface (cards, popovers)', lightValue: '#ffffff', darkValue: '#2c2c2c' },
      { name: '--overlay', description: 'Modal backdrop scrim', lightValue: '#0000007a', darkValue: '#0000007a' },
    ],
  },
  {
    title: 'Shadcn Aliases',
    description: 'Compatibility tokens — map to semantic tokens above. Use these for shadcn/ui component overrides.',
    tokens: [
      { name: '--background', description: 'Page background (→ --bg-base)', lightValue: '#ffffff', darkValue: '#000000' },
      { name: '--foreground', description: 'Default text (→ --content-primary)', lightValue: '#000000', darkValue: '#ffffff' },
      { name: '--primary', description: 'Primary action color', lightValue: '#265262', darkValue: '#b2c2c7' },
      { name: '--primary-foreground', description: 'Text on primary buttons', lightValue: '#ffffff', darkValue: '#000000' },
      { name: '--secondary', description: 'Secondary surface (→ --bg-secondary)', lightValue: '#f5f5f5', darkValue: '#2c2c2c' },
      { name: '--muted', description: 'Muted surface', lightValue: '#f5f5f5', darkValue: '#2c2c2c' },
      { name: '--muted-foreground', description: 'Muted text', lightValue: '#000000a3', darkValue: '#ffffffcc' },
      { name: '--accent', description: 'Accent fill (hover bg)', lightValue: '#0000000a', darkValue: '#ffffff14' },
      { name: '--destructive', description: 'Destructive / danger', lightValue: '#ff5350', darkValue: '#cc4240' },
      { name: '--border', description: 'Default border (→ --border-medium)', lightValue: '#0000001f', darkValue: '#ffffff29' },
      { name: '--input', description: 'Input border', lightValue: '#0000001f', darkValue: '#ffffff29' },
      { name: '--ring', description: 'Focus ring', lightValue: '#265262', darkValue: '#b2c2c7' },
    ],
  },
];
