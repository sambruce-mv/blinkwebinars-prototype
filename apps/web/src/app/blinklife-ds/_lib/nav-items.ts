export interface NavItem {
  label: string;
  href: string;
}

export const FOUNDATION_NAV: NavItem[] = [
  { label: 'Overview', href: '/blinklife-ds' },
  { label: 'Colors', href: '/blinklife-ds/colors' },
  { label: 'Tokens', href: '/blinklife-ds/tokens' },
  { label: 'Typography', href: '/blinklife-ds/typography' },
  { label: 'Shadows', href: '/blinklife-ds/shadows' },
];

export const COMPONENT_NAV: NavItem[] = [
  { label: 'Badge', href: '/blinklife-ds/badge' },
  { label: 'Button', href: '/blinklife-ds/button' },
];
