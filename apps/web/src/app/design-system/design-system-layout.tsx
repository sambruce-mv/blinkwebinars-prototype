'use client';

import { useState, useRef } from 'react';
import { cn } from '@mindvalley-ai-advanced/ui';
import { Button } from '@mindvalley-ai-advanced/ui';
import { Badge } from '@mindvalley-ai-advanced/ui';
import { Input } from '@mindvalley-ai-advanced/ui';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@mindvalley-ai-advanced/ui';
import { Avatar, AvatarImage, AvatarFallback } from '@mindvalley-ai-advanced/ui';
import { Modal, ModalTrigger, ModalContent, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from '@mindvalley-ai-advanced/ui';
import { Toast } from '@mindvalley-ai-advanced/ui';

/* ── Types ───────────────────────────────────────────────────────────────────── */

type Page =
  | 'color-primitives'
  | 'spacing'
  | 'layout'
  | 'shape-elevation'
  | 'typography'
  | 'semantic-colors'
  | 'brand-semantic-colors'
  | 'buttons'
  | 'badge'
  | 'input'
  | 'card'
  | 'avatar'
  | 'modal'
  | 'toast';

interface SidebarItem { id: Page; label: string; }
interface SidebarGroup { label: string; items: SidebarItem[]; }

/* ── Sidebar config ──────────────────────────────────────────────────────────── */

const SIDEBAR_GROUPS: SidebarGroup[] = [
  {
    label: 'Foundation',
    items: [
      { id: 'color-primitives', label: 'Color Primitives' },
      { id: 'spacing', label: 'Spacing' },
      { id: 'layout', label: 'Layout' },
      { id: 'shape-elevation', label: 'Shape & Elevation' },
    ],
  },
  {
    label: 'Semantic',
    items: [
      { id: 'typography', label: 'Typography' },
      { id: 'semantic-colors', label: 'Semantic Colors' },
      { id: 'brand-semantic-colors', label: 'Brand Semantic Colors' },
    ],
  },
  {
    label: 'Components',
    items: [
      { id: 'buttons', label: 'Buttons' },
      { id: 'badge', label: 'Badge' },
      { id: 'input', label: 'Input' },
      { id: 'card', label: 'Card' },
      { id: 'avatar', label: 'Avatar' },
      { id: 'modal', label: 'Modal' },
      { id: 'toast', label: 'Toast' },
    ],
  },
];

/* ── COLOR_REFS ──────────────────────────────────────────────────────────────── */

const COLOR_REFS: Record<string, string> = {
  'Color/Black': '#000000',
  'Color/White': '#ffffff',
  'Color/Black/4A': '#0000000a',
  'Color/Black/8A': '#00000014',
  'Color/Black/12A': '#0000001f',
  'Color/Black/16A': '#00000029',
  'Color/Black/20A': '#00000033',
  'Color/Black/24A': '#0000003d',
  'Color/Black/32A': '#00000052',
  'Color/Black/40A': '#00000066',
  'Color/Black/48A': '#0000007a',
  'Color/Black/64A': '#000000a3',
  'Color/Black/80A': '#000000cc',
  'Color/Black/90A': '#000000e6',
  'Color/White/4A': '#ffffff0a',
  'Color/White/8A': '#ffffff14',
  'Color/White/12A': '#ffffff1f',
  'Color/White/16A': '#ffffff29',
  'Color/White/24A': '#ffffff3d',
  'Color/White/32A': '#ffffff52',
  'Color/White/48A': '#ffffff7a',
  'Color/White/64A': '#ffffffa3',
  'Color/White/80A': '#ffffffcc',
  'Color/White/90A': '#ffffffe6',
  'Color/Grey/50': '#fafafa',
  'Color/Grey/100': '#f5f5f5',
  'Color/Grey/200': '#e5e5e5',
  'Color/Grey/300': '#d4d4d4',
  'Color/Grey/400': '#a3a3a3',
  'Color/Grey/500': '#737373',
  'Color/Grey/600': '#525252',
  'Color/Grey/700': '#404040',
  'Color/Grey/800': '#2c2c2c',
  'Color/Grey/900': '#1d1d1d',
  'Color/Grey/950': '#0a0a0a',
  'Color/Emerald/50': '#e5f4f4',
  'Color/Emerald/100': '#cceae9',
  'Color/Emerald/200': '#99d5d3',
  'Color/Emerald/300': '#66c0bd',
  'Color/Emerald/400': '#33aba7',
  'Color/Emerald/500': '#009691',
  'Color/Emerald/600': '#007874',
  'Color/Emerald/700': '#005a57',
  'Color/Emerald/800': '#003c3a',
  'Color/Emerald/900': '#001e1d',
  'Color/Emerald/950': '#000f0f',
  'Color/Emerald/500/8A': '#00969114',
  'Color/Emerald/500/12A': '#0096911f',
  'Color/Emerald/500/32A': '#00969152',
  'Color/Crimson/50': '#ffeeed',
  'Color/Crimson/100': '#ffdddc',
  'Color/Crimson/200': '#ffbab9',
  'Color/Crimson/500': '#ff5350',
  'Color/Crimson/600': '#cc4240',
  'Color/Crimson/700': '#993230',
  'Color/Crimson/900': '#331110',
  'Color/Crimson/950': '#1a0808',
  'Color/Gold/50': '#fef9ea',
  'Color/Gold/100': '#fcf3d6',
  'Color/Gold/200': '#fae7ac',
  'Color/Gold/500': '#f2c230',
  'Color/Gold/700': '#91741d',
  'Color/Gold/800': '#614e13',
  'Color/Gold/950': '#181305',
  'Color/Navy/50': '#f2f5f8',
  'Color/Navy/100': '#d9e2ea',
};

/* ── T1 Color palette data ───────────────────────────────────────────────────── */

interface Swatch { shade: string; hex: string; }
interface ColorFamily { name: string; prefix: string; shades: Swatch[]; }

const FOUNDATION_FAMILIES: ColorFamily[] = [
  {
    name: 'Grey',
    prefix: 'grey',
    shades: [
      { shade: '50', hex: '#fafafa' }, { shade: '100', hex: '#f5f5f5' },
      { shade: '200', hex: '#e5e5e5' }, { shade: '300', hex: '#d4d4d4' },
      { shade: '400', hex: '#a3a3a3' }, { shade: '500', hex: '#737373' },
      { shade: '600', hex: '#525252' }, { shade: '700', hex: '#404040' },
      { shade: '800', hex: '#2c2c2c' }, { shade: '900', hex: '#1d1d1d' },
      { shade: '950', hex: '#0a0a0a' },
    ],
  },
  {
    name: 'Emerald (Brand)',
    prefix: 'emerald',
    shades: [
      { shade: '50', hex: '#e5f4f4' }, { shade: '100', hex: '#cceae9' },
      { shade: '200', hex: '#99d5d3' }, { shade: '300', hex: '#66c0bd' },
      { shade: '400', hex: '#33aba7' }, { shade: '500', hex: '#009691' },
      { shade: '600', hex: '#007874' }, { shade: '700', hex: '#005a57' },
      { shade: '800', hex: '#003c3a' }, { shade: '900', hex: '#001e1d' },
      { shade: '950', hex: '#000f0f' },
    ],
  },
  {
    name: 'Navy',
    prefix: 'navy',
    shades: [
      { shade: '50', hex: '#f2f5f8' }, { shade: '100', hex: '#d9e2ea' },
      { shade: '200', hex: '#b3c5d5' }, { shade: '300', hex: '#8da8c0' },
      { shade: '400', hex: '#678bac' }, { shade: '500', hex: '#285b89' },
      { shade: '600', hex: '#023e74' }, { shade: '700', hex: '#023563' },
      { shade: '800', hex: '#012546' }, { shade: '900', hex: '#011c34' },
      { shade: '950', hex: '#011323' },
    ],
  },
  {
    name: 'Teal',
    prefix: 'teal',
    shades: [
      { shade: '50', hex: '#f2f5f6' }, { shade: '100', hex: '#e5ebec' },
      { shade: '200', hex: '#d9e0e3' }, { shade: '300', hex: '#b2c2c7' },
      { shade: '400', hex: '#738f99' }, { shade: '500', hex: '#4d707e' },
      { shade: '600', hex: '#265262' }, { shade: '700', hex: '#003346' },
      { shade: '800', hex: '#002938' }, { shade: '900', hex: '#001f2a' },
      { shade: '950', hex: '#00141c' },
    ],
  },
  {
    name: 'Sage',
    prefix: 'sage',
    shades: [
      { shade: '50', hex: '#f5f9f8' }, { shade: '100', hex: '#ebf2f1' },
      { shade: '200', hex: '#d7e5e3' }, { shade: '300', hex: '#c3d9d5' },
      { shade: '400', hex: '#afc7bf' }, { shade: '500', hex: '#9bbfb9' },
      { shade: '600', hex: '#7c9994' }, { shade: '700', hex: '#5d736f' },
      { shade: '800', hex: '#3e4c4a' }, { shade: '900', hex: '#1f2625' },
      { shade: '950', hex: '#101313' },
    ],
  },
  {
    name: 'Lime',
    prefix: 'lime',
    shades: [
      { shade: '50', hex: '#fbfeee' }, { shade: '100', hex: '#f7fddd' },
      { shade: '200', hex: '#eefbbc' }, { shade: '300', hex: '#e6fa9a' },
      { shade: '400', hex: '#ddf879' }, { shade: '500', hex: '#d5f657' },
      { shade: '600', hex: '#c0dd4e' }, { shade: '700', hex: '#95ac3d' },
      { shade: '800', hex: '#6b7b2c' }, { shade: '900', hex: '#404a1a' },
      { shade: '950', hex: '#151909' },
    ],
  },
  {
    name: 'Violet',
    prefix: 'violet',
    shades: [
      { shade: '50', hex: '#f0f0fd' }, { shade: '100', hex: '#e1e1fc' },
      { shade: '200', hex: '#c3c4f9' }, { shade: '300', hex: '#a4a6f6' },
      { shade: '400', hex: '#8688f3' }, { shade: '500', hex: '#686af0' },
      { shade: '600', hex: '#5355c0' }, { shade: '700', hex: '#3e4090' },
      { shade: '800', hex: '#2a2b60' }, { shade: '900', hex: '#151530' },
      { shade: '950', hex: '#0a0b18' },
    ],
  },
  {
    name: 'Gold (Warning)',
    prefix: 'gold',
    shades: [
      { shade: '50', hex: '#fef9ea' }, { shade: '100', hex: '#fcf3d6' },
      { shade: '200', hex: '#fae7ac' }, { shade: '300', hex: '#f7da83' },
      { shade: '400', hex: '#f5ce59' }, { shade: '500', hex: '#f2c230' },
      { shade: '600', hex: '#c29b26' }, { shade: '700', hex: '#91741d' },
      { shade: '800', hex: '#614e13' }, { shade: '900', hex: '#30270a' },
      { shade: '950', hex: '#181305' },
    ],
  },
  {
    name: 'Sienna',
    prefix: 'sienna',
    shades: [
      { shade: '50', hex: '#feefe6' }, { shade: '100', hex: '#fcdecd' },
      { shade: '200', hex: '#fabe9b' }, { shade: '300', hex: '#f79d69' },
      { shade: '400', hex: '#f57d37' }, { shade: '500', hex: '#f25c05' },
      { shade: '600', hex: '#c24a04' }, { shade: '700', hex: '#913703' },
      { shade: '800', hex: '#612502' }, { shade: '900', hex: '#301201' },
      { shade: '950', hex: '#180901' },
    ],
  },
  {
    name: 'Crimson (Error)',
    prefix: 'crimson',
    shades: [
      { shade: '50', hex: '#ffeeed' }, { shade: '100', hex: '#ffdddc' },
      { shade: '200', hex: '#ffbab9' }, { shade: '300', hex: '#ff9896' },
      { shade: '400', hex: '#ff7573' }, { shade: '500', hex: '#ff5350' },
      { shade: '600', hex: '#cc4240' }, { shade: '700', hex: '#993230' },
      { shade: '800', hex: '#662120' }, { shade: '900', hex: '#331110' },
      { shade: '950', hex: '#1a0808' },
    ],
  },
];

const ALPHA_FAMILIES: ColorFamily[] = [
  {
    name: 'Black Alpha',
    prefix: 'black-a',
    shades: [
      { shade: '4%', hex: '#0000000a' }, { shade: '8%', hex: '#00000014' },
      { shade: '12%', hex: '#0000001f' }, { shade: '16%', hex: '#00000029' },
      { shade: '20%', hex: '#00000033' }, { shade: '24%', hex: '#0000003d' },
      { shade: '32%', hex: '#00000052' }, { shade: '40%', hex: '#00000066' },
      { shade: '48%', hex: '#0000007a' }, { shade: '64%', hex: '#000000a3' },
      { shade: '80%', hex: '#000000cc' }, { shade: '90%', hex: '#000000e6' },
    ],
  },
  {
    name: 'White Alpha',
    prefix: 'white-a',
    shades: [
      { shade: '4%', hex: '#ffffff0a' }, { shade: '8%', hex: '#ffffff14' },
      { shade: '12%', hex: '#ffffff1f' }, { shade: '16%', hex: '#ffffff29' },
      { shade: '24%', hex: '#ffffff3d' }, { shade: '32%', hex: '#ffffff52' },
      { shade: '48%', hex: '#ffffff7a' }, { shade: '64%', hex: '#ffffffa3' },
      { shade: '80%', hex: '#ffffffcc' }, { shade: '90%', hex: '#ffffffe6' },
    ],
  },
];

/* ── Spacing data ────────────────────────────────────────────────────────────── */

const SPACING_SCALE = [
  { token: '0', px: 0 }, { token: '0.5', px: 2 }, { token: '1', px: 4 },
  { token: '1.5', px: 6 }, { token: '2', px: 8 }, { token: '2.5', px: 10 },
  { token: '3', px: 12 }, { token: '3.5', px: 14 }, { token: '4', px: 16 },
  { token: '5', px: 20 }, { token: '6', px: 24 }, { token: '7', px: 28 },
  { token: '8', px: 32 }, { token: '9', px: 36 }, { token: '10', px: 40 },
  { token: '11', px: 44 }, { token: '12', px: 48 }, { token: '14', px: 56 },
  { token: '16', px: 64 }, { token: '20', px: 80 }, { token: '24', px: 96 },
  { token: '28', px: 112 }, { token: '32', px: 128 }, { token: '36', px: 144 },
  { token: '40', px: 160 }, { token: '44', px: 176 }, { token: '48', px: 192 },
  { token: '52', px: 208 }, { token: '56', px: 224 }, { token: '60', px: 240 },
  { token: '64', px: 256 }, { token: '72', px: 288 }, { token: '80', px: 320 },
  { token: '96', px: 384 },
];

/* ── Layout data ─────────────────────────────────────────────────────────────── */

const BREAKPOINTS = [
  { name: 'sm', px: 640, prefix: 'sm:', desc: 'Small — portrait tablet' },
  { name: 'md', px: 768, prefix: 'md:', desc: 'Medium — landscape tablet' },
  { name: 'lg', px: 1024, prefix: 'lg:', desc: 'Large — small laptop' },
  { name: 'xl', px: 1280, prefix: 'xl:', desc: 'XL — desktop' },
  { name: '2xl', px: 1536, prefix: '2xl:', desc: 'XXL — wide display' },
];

/* ── Semantic color data ─────────────────────────────────────────────────────── */

interface SemanticToken { name: string; light: string; dark: string; }
interface SemanticColorGroup { group: string; tokens: SemanticToken[]; }

const SEMANTIC_COLORS: SemanticColorGroup[] = [
  {
    group: 'Content',
    tokens: [
      { name: 'Primary', light: 'Color/Black', dark: 'Color/White' },
      { name: 'Secondary', light: 'Color/Black/80A', dark: 'Color/White/90A' },
      { name: 'Tertiary', light: 'Color/Black/64A', dark: 'Color/White/64A' },
      { name: 'Quaternary', light: 'Color/Black/48A', dark: 'Color/White/48A' },
      { name: 'Disabled', light: 'Color/Black/32A', dark: 'Color/White/32A' },
    ],
  },
  {
    group: 'Background',
    tokens: [
      { name: 'Base', light: 'Color/White', dark: 'Color/Black' },
      { name: 'Primary', light: 'Color/Grey/50', dark: 'Color/Grey/900' },
      { name: 'Secondary', light: 'Color/Grey/100', dark: 'Color/Grey/800' },
      { name: 'Alpha Faint', light: 'Color/Black/4A', dark: 'Color/White/4A' },
      { name: 'Alpha Subtle', light: 'Color/Black/8A', dark: 'Color/White/8A' },
    ],
  },
  {
    group: 'Border',
    tokens: [
      { name: 'Light', light: 'Color/Black/8A', dark: 'Color/White/8A' },
      { name: 'Medium', light: 'Color/Black/12A', dark: 'Color/White/12A' },
      { name: 'Strong', light: 'Color/Black/16A', dark: 'Color/White/16A' },
      { name: 'Solid', light: 'Color/Grey/200', dark: 'Color/Grey/700' },
    ],
  },
  {
    group: 'Status / Success',
    tokens: [
      { name: 'Background', light: 'Color/Emerald/50', dark: 'Color/Emerald/950' },
      { name: 'Content', light: 'Color/Emerald/800', dark: 'Color/Emerald/100' },
      { name: 'Border', light: 'Color/Emerald/200', dark: 'Color/Emerald/700' },
    ],
  },
  {
    group: 'Status / Warning',
    tokens: [
      { name: 'Background', light: 'Color/Gold/50', dark: 'Color/Gold/950' },
      { name: 'Content', light: 'Color/Gold/800', dark: 'Color/Gold/200' },
      { name: 'Border', light: 'Color/Gold/200', dark: 'Color/Gold/700' },
    ],
  },
  {
    group: 'Status / Error',
    tokens: [
      { name: 'Background', light: 'Color/Crimson/50', dark: 'Color/Crimson/950' },
      { name: 'Content', light: 'Color/Crimson/900', dark: 'Color/Crimson/200' },
      { name: 'Border', light: 'Color/Crimson/200', dark: 'Color/Crimson/700' },
    ],
  },
];

const BRAND_SEMANTIC_COLORS: SemanticColorGroup[] = [
  {
    group: 'Content / Brand',
    tokens: [
      { name: 'Primary', light: 'Color/Emerald/500', dark: 'Color/Emerald/400' },
    ],
  },
  {
    group: 'Background / Brand',
    tokens: [
      { name: 'Faint', light: 'Color/Emerald/50', dark: 'Color/Emerald/50' },
      { name: 'Subtle', light: 'Color/Emerald/100', dark: 'Color/Emerald/950' },
      { name: 'Strong', light: 'Color/Emerald/900', dark: 'Color/Emerald/900' },
    ],
  },
  {
    group: 'Border / Brand',
    tokens: [
      { name: 'Default', light: 'Color/Emerald/400', dark: 'Color/Emerald/400' },
      { name: 'Light', light: 'Color/Emerald/500/8A', dark: 'Color/Emerald/500/8A' },
      { name: 'Medium', light: 'Color/Emerald/500/12A', dark: 'Color/Emerald/500/12A' },
      { name: 'Strong', light: 'Color/Emerald/500/32A', dark: 'Color/Emerald/500/32A' },
      { name: 'Solid', light: 'Color/Emerald/500', dark: 'Color/Emerald/500' },
    ],
  },
  {
    group: 'Button / Brand',
    tokens: [
      { name: 'Filled BG', light: 'Color/Emerald/500', dark: 'Color/Emerald/500' },
      { name: 'Filled BG Hover', light: 'Color/Emerald/400', dark: 'Color/Emerald/400' },
    ],
  },
];

/* ── Typography data ─────────────────────────────────────────────────────────── */

interface ResponsiveTypographyRow {
  cls: string;
  weight: number;
  tracking?: string;
  desktop: { size: number; lh: number | 'normal' };
  tablet?: { size: number; lh: number | 'normal' };
  mobile?: { size: number; lh: number | 'normal' };
}

interface FixedTypographyRow { cls: string; spec: string; }

const TITLE_BOLD: ResponsiveTypographyRow[] = [
  { cls: 'title-bold-1', weight: 600, tracking: '-0.25px', desktop: { size: 72, lh: 80 }, tablet: { size: 56, lh: 56 }, mobile: { size: 40, lh: 'normal' } },
  { cls: 'title-bold-2', weight: 600, tracking: '-0.25px', desktop: { size: 60, lh: 68 }, tablet: { size: 48, lh: 52 }, mobile: { size: 36, lh: 'normal' } },
  { cls: 'title-bold-3', weight: 600, tracking: '-0.25px', desktop: { size: 48, lh: 56 }, tablet: { size: 40, lh: 48 }, mobile: { size: 32, lh: 'normal' } },
  { cls: 'title-bold-4', weight: 600, tracking: '-0.25px', desktop: { size: 40, lh: 48 }, tablet: { size: 32, lh: 40 }, mobile: { size: 28, lh: 'normal' } },
  { cls: 'title-bold-5', weight: 600, tracking: '-0.25px', desktop: { size: 32, lh: 40 }, tablet: { size: 28, lh: 36 }, mobile: { size: 24, lh: 'normal' } },
  { cls: 'title-bold-6', weight: 600, tracking: '-0.25px', desktop: { size: 28, lh: 36 }, tablet: { size: 24, lh: 32 }, mobile: { size: 22, lh: 'normal' } },
  { cls: 'title-bold-7', weight: 600, desktop: { size: 24, lh: 32 }, tablet: { size: 22, lh: 28 }, mobile: { size: 20, lh: 'normal' } },
  { cls: 'title-bold-8', weight: 600, desktop: { size: 20, lh: 28 }, tablet: { size: 18, lh: 24 }, mobile: { size: 18, lh: 'normal' } },
  { cls: 'title-bold-9', weight: 600, desktop: { size: 18, lh: 24 } },
  { cls: 'title-bold-10', weight: 600, desktop: { size: 16, lh: 24 } },
  { cls: 'title-bold-11', weight: 600, desktop: { size: 14, lh: 20 } },
];

const TITLE_REGULAR: ResponsiveTypographyRow[] = [
  { cls: 'title-1', weight: 400, tracking: '-0.25px', desktop: { size: 72, lh: 80 }, tablet: { size: 56, lh: 56 }, mobile: { size: 40, lh: 'normal' } },
  { cls: 'title-2', weight: 400, tracking: '-0.25px', desktop: { size: 60, lh: 68 }, tablet: { size: 48, lh: 52 }, mobile: { size: 36, lh: 'normal' } },
  { cls: 'title-3', weight: 400, tracking: '-0.25px', desktop: { size: 48, lh: 56 }, tablet: { size: 40, lh: 48 }, mobile: { size: 32, lh: 'normal' } },
  { cls: 'title-4', weight: 400, tracking: '-0.25px', desktop: { size: 40, lh: 48 }, tablet: { size: 32, lh: 40 }, mobile: { size: 28, lh: 'normal' } },
  { cls: 'title-5', weight: 400, tracking: '-0.25px', desktop: { size: 32, lh: 40 }, tablet: { size: 28, lh: 36 }, mobile: { size: 24, lh: 'normal' } },
  { cls: 'title-6', weight: 400, tracking: '-0.25px', desktop: { size: 28, lh: 36 }, tablet: { size: 24, lh: 32 }, mobile: { size: 22, lh: 'normal' } },
  { cls: 'title-7', weight: 400, desktop: { size: 24, lh: 32 }, tablet: { size: 22, lh: 28 }, mobile: { size: 20, lh: 'normal' } },
  { cls: 'title-8', weight: 400, desktop: { size: 20, lh: 28 }, tablet: { size: 18, lh: 24 }, mobile: { size: 18, lh: 'normal' } },
  { cls: 'title-9', weight: 400, desktop: { size: 18, lh: 24 } },
  { cls: 'title-10', weight: 400, desktop: { size: 16, lh: 24 } },
  { cls: 'title-11', weight: 400, desktop: { size: 14, lh: 20 } },
];

const BODY: FixedTypographyRow[] = [
  { cls: 'body-large', spec: '20/28 · 400 · +0.4px' },
  { cls: 'body', spec: '16/24 · 400 · +0.4px' },
  { cls: 'body-small', spec: '14/20 · 400 · +0.4px' },
  { cls: 'body-xs', spec: '12/16 · 400 · +0.4px' },
  { cls: 'body-small-bold', spec: '14/20 · 600 · +0.4px' },
];

const UTILITY: FixedTypographyRow[] = [
  { cls: 'overline-text', spec: '11/16 · 700 · uppercase · +0.12px' },
  { cls: 'button-text', spec: '16/24 · 600 · +0.4px' },
  { cls: 'caption-disclaimer', spec: '12/16 · 400 · +0.4px' },
  { cls: 'timer-text', spec: '48/48 · 600 · tabular-nums' },
];

/* ── Shape & Elevation data ──────────────────────────────────────────────────── */

const SHADOWS = [
  { name: 'shadow-subtle', value: '0 4px 12px rgba(0,0,0,0.04)', desc: 'Card hovers, light lift' },
  { name: 'shadow-moderate', value: '0 8px 24px rgba(0,0,0,0.08)', desc: 'Dropdowns, menus' },
  { name: 'shadow-strong', value: '0 12px 24px rgba(0,0,0,0.24)', desc: 'Tooltips, popovers' },
  { name: 'shadow-elevate', value: '0 24px 24px -28px rgba(0,0,0,0.4), 0 12px 12px rgba(0,0,0,0.04)', desc: 'Sticky headers, FABs' },
  { name: 'shadow-modal', value: '0 30px 90px rgba(0,0,0,0.24)', desc: 'Dialogs, overlays' },
];

const RADII = [
  { cls: 'rounded-xs', value: '8px', use: 'Small badges, chips, tags' },
  { cls: 'rounded-sm', value: '12px', use: 'Input fields, small cards' },
  { cls: 'rounded-md', value: '16px', use: 'Default cards, buttons (lg)' },
  { cls: 'rounded-lg', value: '20px', use: 'Panels, modals, large cards' },
  { cls: 'rounded-xl', value: '24px', use: 'Feature blocks, hero sections' },
  { cls: 'rounded-full', value: '9999px', use: 'Pills, circular avatars, toggles' },
];

/* ── Shared sub-components ───────────────────────────────────────────────────── */

function PageHeader({ title, description, source }: { title: string; description: string; source?: string }) {
  return (
    <div className="mb-14 pb-12 border-b border-grey-200">
      <h1 className="title-bold-3 text-grey-950 mb-5 text-balance">{title}</h1>
      <p className="body-large text-grey-700 max-w-xl text-pretty">{description}</p>
      {source && (
        <p className="caption-disclaimer text-grey-500 mt-5 uppercase tracking-[0.08em]">{source}</p>
      )}
    </div>
  );
}

function SubHeading({ children, first }: { children: React.ReactNode; first?: boolean }) {
  return (
    <h2 className={cn('overline-text text-grey-950 mb-6 text-balance', first ? 'mt-10' : 'mt-14 pt-8 border-t border-grey-200')}>
      {children}
    </h2>
  );
}

function Demo({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('bg-grey-50 rounded-lg p-8 mb-12', className)}>
      {children}
    </div>
  );
}

/* ── Color swatch card ───────────────────────────────────────────────────────── */

function ColorCardsView({ families }: { families: ColorFamily[] }) {
  return (
    <div className="space-y-8">
      {families.map((family) => (
        <div key={family.prefix}>
          <h4 className="overline-text text-grey-950 mb-3">{family.name}</h4>
          <div className="flex flex-wrap gap-3">
            {family.shades.map((swatch) => (
              <div key={swatch.shade} className="w-20">
                <div
                  className="h-14 w-full rounded"
                  style={{ backgroundColor: swatch.hex, outline: '1px solid rgba(0,0,0,0.08)', outlineOffset: '-1px' }}
                />
                <p className="body-xs text-grey-700 mt-1.5 tabular-nums">{swatch.shade}</p>
                <p className="body-xs text-grey-500 truncate tabular-nums">{swatch.hex}</p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── Semantic color table ────────────────────────────────────────────────────── */

function SemanticColorTable({ groups }: { groups: SemanticColorGroup[] }) {
  return (
    <div className="space-y-12">
      {groups.map((grp) => (
        <div key={grp.group}>
          <h3 className="overline-text text-grey-950 mb-4">{grp.group}</h3>
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-grey-200">
                <th className="overline-text text-grey-950 text-left py-3 pr-8 w-44">Name</th>
                <th className="overline-text text-grey-950 text-left py-3 pr-8">Light</th>
                <th className="overline-text text-grey-950 text-left py-3">Dark</th>
              </tr>
            </thead>
            <tbody>
              {grp.tokens.map((tok) => (
                <tr key={tok.name} className="border-b border-grey-100">
                  <td className="body-small text-grey-700 py-3.5 pr-8">{tok.name}</td>
                  <td className="py-3.5 pr-8">
                    <div className="flex items-center gap-2.5">
                      <div className="h-5 w-5 rounded shrink-0" style={{ backgroundColor: COLOR_REFS[tok.light] ?? tok.light, outline: '1px solid rgba(0,0,0,0.08)', outlineOffset: '-1px' }} />
                      <span className="body-xs text-grey-700">{tok.light}</span>
                    </div>
                  </td>
                  <td className="py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="h-5 w-5 rounded shrink-0" style={{ backgroundColor: COLOR_REFS[tok.dark] ?? tok.dark, outline: '1px solid rgba(0,0,0,0.08)', outlineOffset: '-1px' }} />
                      <span className="body-xs text-grey-700">{tok.dark}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}

/* ── Typography table helpers ────────────────────────────────────────────────── */

function sizeLabel(bp: { size: number; lh: number | 'normal' }) {
  return bp.lh === 'normal' ? `${bp.size}px` : `${bp.size}/${bp.lh}px`;
}

function TitleTypographyTable({ title, rows, first }: { title: string; rows: ResponsiveTypographyRow[]; first?: boolean }) {
  return (
    <div className={cn('mb-16', first ? '' : 'pt-8 border-t border-grey-200')}>
      <h3 className="overline-text text-grey-950 mb-8">{title}</h3>
      <div className="divide-y divide-grey-100">
        {rows.map((row) => {
          const breakpoints = [
            { label: 'Desktop', spec: row.desktop },
            ...(row.tablet ? [{ label: 'Tablet', spec: row.tablet }] : []),
            ...(row.mobile ? [{ label: 'Mobile', spec: row.mobile }] : []),
          ];
          return (
            <div key={row.cls} className="py-8">
              <div className="flex items-center gap-3 mb-6">
                <span className="caption-disclaimer text-grey-800 font-medium">.{row.cls}</span>
                <span className="caption-disclaimer text-grey-300">·</span>
                <span className="caption-disclaimer text-grey-500">{row.weight} weight</span>
                {row.tracking && (
                  <>
                    <span className="caption-disclaimer text-grey-300">·</span>
                    <span className="caption-disclaimer text-grey-500">{row.tracking}</span>
                  </>
                )}
              </div>
              <div className={cn('gap-10', breakpoints.length > 1 ? 'grid grid-cols-3' : 'grid grid-cols-1')}>
                {breakpoints.map(({ label, spec }) => (
                  <div key={label}>
                    <p className="caption-disclaimer text-grey-400 mb-4 uppercase tracking-[0.08em]">{label}</p>
                    <div className="text-grey-900 truncate leading-none" style={{ fontSize: `${spec.size}px`, fontWeight: row.weight, letterSpacing: row.tracking }}>
                      The quick brown fox
                    </div>
                    <p className="caption-disclaimer text-grey-400 mt-3 tabular-nums">{sizeLabel(spec)}</p>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function FixedTypographyTable({ title, rows }: { title: string; rows: FixedTypographyRow[] }) {
  return (
    <div className="mb-16 pt-8 border-t border-grey-200">
      <h3 className="overline-text text-grey-950 mb-8">{title}</h3>
      <div className="divide-y divide-grey-100">
        {rows.map((row) => (
          <div key={row.cls} className="flex items-baseline gap-6 py-5">
            <span className="caption-disclaimer text-grey-800 font-medium w-44 shrink-0">.{row.cls}</span>
            <span className={`${row.cls} text-grey-900 flex-1 min-w-0 truncate`}>
              The quick brown fox jumps over the lazy dog
            </span>
            <span className="caption-disclaimer text-grey-500 shrink-0 tabular-nums">{row.spec}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Page components ─────────────────────────────────────────────────────────── */

function ColorPrimitivesPage() {
  return (
    <div>
      <PageHeader
        title="Color Primitives"
        description="The raw T1 palette — every named hue and shade in the design token system. These are the building blocks for semantic and component tokens."
        source="packages/ui/src/globals.css · @theme inline"
      />
      <SubHeading first>Named Palettes</SubHeading>
      <ColorCardsView families={FOUNDATION_FAMILIES} />
      <SubHeading>Alpha Scales</SubHeading>
      <p className="body text-grey-800 mb-8 max-w-2xl">
        Alpha variants are used for overlays, hover states, borders, and surfaces. They maintain visual harmony against any background.
      </p>
      <ColorCardsView families={ALPHA_FAMILIES} />
    </div>
  );
}

function SpacingPage() {
  const maxPx = 384;
  return (
    <div>
      <PageHeader
        title="Spacing"
        description="Tailwind's default 4px-base spacing scale. Use these tokens for margin, padding, gap, width, and height to maintain consistent rhythm."
        source="Tailwind CSS v4 · 4px base unit"
      />
      <SubHeading first>Spacing Scale</SubHeading>
      <div className="divide-y divide-grey-100">
        {SPACING_SCALE.map(({ token, px }) => (
          <div key={token} className="flex items-center gap-6 py-3">
            <span className="caption-disclaimer text-grey-800 font-medium w-12 shrink-0 tabular-nums">{token}</span>
            <span className="caption-disclaimer text-grey-400 w-12 shrink-0 tabular-nums">{px}px</span>
            <div className="flex-1 flex items-center">
              {px > 0 && (
                <div
                  className="h-4 bg-emerald-200 rounded-sm shrink-0"
                  style={{ width: `${(px / maxPx) * 100}%`, maxWidth: '100%' }}
                />
              )}
            </div>
            <code className="caption-disclaimer text-grey-400 shrink-0">p-{token} · m-{token} · gap-{token}</code>
          </div>
        ))}
      </div>
    </div>
  );
}

function LayoutPage() {
  return (
    <div>
      <PageHeader
        title="Layout"
        description="Breakpoints, grid system, and common layout patterns. All breakpoints use min-width (mobile-first) media queries."
        source="Tailwind CSS v4 · apps/web/src/app/"
      />

      <SubHeading first>Breakpoints</SubHeading>
      <table className="w-full border-collapse mb-12">
        <thead>
          <tr className="border-b border-grey-200">
            <th className="overline-text text-grey-950 text-left py-3 pr-8 w-20">Name</th>
            <th className="overline-text text-grey-950 text-left py-3 pr-8 w-24">Width</th>
            <th className="overline-text text-grey-950 text-left py-3 pr-8 w-32">Prefix</th>
            <th className="overline-text text-grey-950 text-left py-3">Description</th>
          </tr>
        </thead>
        <tbody>
          {BREAKPOINTS.map((bp) => (
            <tr key={bp.name} className="border-b border-grey-100">
              <td className="body-small text-grey-700 py-3.5 pr-8 font-medium">{bp.name}</td>
              <td className="body-small text-grey-700 py-3.5 pr-8 tabular-nums">{bp.px}px</td>
              <td className="py-3.5 pr-8">
                <code className="body-xs bg-grey-100 px-1.5 py-0.5 rounded">{bp.prefix}</code>
              </td>
              <td className="body-small text-grey-500 py-3.5">{bp.desc}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <SubHeading>Grid System</SubHeading>
      <p className="body text-grey-800 mb-6 max-w-2xl">
        Use Tailwind&apos;s <code className="body-xs bg-grey-100 px-1.5 py-0.5 rounded">grid</code> utilities with responsive column counts.
        The standard content column widths below are commonly used across pages.
      </p>
      <div className="space-y-3 mb-12">
        {[
          { cols: 1, label: '1 col — full width', desc: 'Hero sections, single content blocks' },
          { cols: 2, label: '2 col — halves', desc: 'Side-by-side comparison, feature pairs' },
          { cols: 3, label: '3 col — thirds', desc: 'Feature grids, speaker cards' },
          { cols: 4, label: '4 col — quarters', desc: 'Thumbnail grids, stat blocks' },
        ].map(({ cols, label, desc }) => (
          <div key={cols}>
            <p className="caption-disclaimer text-grey-500 mb-1.5">{label} — {desc}</p>
            <div className={`grid gap-2`} style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
              {Array.from({ length: cols }).map((_, i) => (
                <div key={i} className="h-10 rounded bg-emerald-100 border border-emerald-200 flex items-center justify-center">
                  <span className="caption-disclaimer text-emerald-700">col</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <SubHeading>Container</SubHeading>
      <p className="body text-grey-800 mb-6 max-w-2xl">
        The root layout uses <code className="body-xs bg-grey-100 px-1.5 py-0.5 rounded">container mx-auto px-4</code> for page content.
        Page-level max-widths are set per-route using <code className="body-xs bg-grey-100 px-1.5 py-0.5 rounded">max-w-*</code> utilities.
      </p>
      <table className="w-full border-collapse mb-12">
        <thead>
          <tr className="border-b border-grey-200">
            <th className="overline-text text-grey-950 text-left py-3 pr-8">Utility</th>
            <th className="overline-text text-grey-950 text-left py-3 pr-8">Max Width</th>
            <th className="overline-text text-grey-950 text-left py-3">Use</th>
          </tr>
        </thead>
        <tbody>
          {[
            { cls: 'max-w-sm', val: '24rem / 384px', use: 'Forms, narrow dialogs' },
            { cls: 'max-w-md', val: '28rem / 448px', use: 'Cards, modals' },
            { cls: 'max-w-lg', val: '32rem / 512px', use: 'Content panels, summaries' },
            { cls: 'max-w-xl', val: '36rem / 576px', use: 'Article body, descriptions' },
            { cls: 'max-w-2xl', val: '42rem / 672px', use: 'Rich content, listings' },
            { cls: 'max-w-4xl', val: '56rem / 896px', use: 'Page-level content areas' },
            { cls: 'max-w-5xl', val: '64rem / 1024px', use: 'Dashboard main columns' },
          ].map((r) => (
            <tr key={r.cls} className="border-b border-grey-100">
              <td className="py-3.5 pr-8">
                <code className="body-xs bg-grey-100 px-1.5 py-0.5 rounded">{r.cls}</code>
              </td>
              <td className="body-small text-grey-700 py-3.5 pr-8 tabular-nums">{r.val}</td>
              <td className="body-small text-grey-500 py-3.5">{r.use}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ShapeElevationPage() {
  return (
    <div>
      <PageHeader
        title="Shape & Elevation"
        description="Border radius tokens and shadow scale. Use the lightest shadow that communicates the correct elevation level."
        source="packages/ui/src/globals.css"
      />

      <SubHeading first>Border Radius</SubHeading>
      <div className="flex flex-wrap gap-8 bg-grey-50 rounded-lg p-8 mb-12">
        {RADII.map((r) => (
          <div key={r.cls} className="flex flex-col items-center gap-3">
            <div className="h-16 w-16 bg-navy-100 border border-navy-200" style={{ borderRadius: r.value }} />
            <div className="text-center">
              <p className="caption-disclaimer text-grey-800 font-medium">.{r.cls}</p>
              <p className="caption-disclaimer text-grey-400 tabular-nums mt-0.5">{r.value}</p>
              <p className="caption-disclaimer text-grey-500 mt-1 max-w-[80px] text-center">{r.use}</p>
            </div>
          </div>
        ))}
      </div>

      <SubHeading>Shadows</SubHeading>
      <div className="flex flex-wrap gap-8 bg-grey-50 rounded-lg p-8 mb-4">
        {SHADOWS.map((s) => (
          <div key={s.name} className="flex flex-col items-center gap-4">
            <div className="h-24 w-40 rounded-lg bg-white" style={{ boxShadow: s.value }} />
            <div className="text-center">
              <p className="caption-disclaimer text-grey-800 font-medium">{s.name}</p>
              <p className="caption-disclaimer text-grey-500 mt-1 max-w-[120px] text-center">{s.desc}</p>
            </div>
          </div>
        ))}
      </div>
      <p className="body-small text-grey-500 mb-12">
        Reference via CSS: <code className="body-xs bg-grey-100 px-1.5 py-0.5 rounded">box-shadow: var(--shadow-moderate)</code>
      </p>
    </div>
  );
}

function TypographyPage() {
  return (
    <div>
      <PageHeader
        title="Typography"
        description="The full BlinkWebinars type scale. Title classes are responsive — they adapt across three breakpoints. Body and utility classes are fixed."
        source="packages/ui/src/globals.css · Google Sans Flex"
      />
      <TitleTypographyTable title="Title Bold" rows={TITLE_BOLD} first />
      <TitleTypographyTable title="Title Regular" rows={TITLE_REGULAR} />
      <FixedTypographyTable title="Body" rows={BODY} />
      <FixedTypographyTable title="Utility" rows={UTILITY} />
    </div>
  );
}

function SemanticColorsPage() {
  return (
    <div>
      <PageHeader
        title="Semantic Colors"
        description="T2 contextual tokens — content, backgrounds, borders, and status. Each token resolves to a different value in light and dark mode."
        source="packages/ui/src/globals.css · :root and .dark"
      />
      <SubHeading first>All Semantic Tokens</SubHeading>
      <SemanticColorTable groups={SEMANTIC_COLORS} />
    </div>
  );
}

function BrandSemanticColorsPage() {
  return (
    <div>
      <PageHeader
        title="Brand Semantic Colors"
        description="T2 brand tokens built on the Emerald palette. Use these for primary CTAs, brand chrome, and highlighted surfaces."
        source="packages/ui/src/globals.css · --content-brand-*, --bg-brand-*, --border-brand-*, --btn-brand-*"
      />
      <SubHeading first>Brand Tokens</SubHeading>
      <SemanticColorTable groups={BRAND_SEMANTIC_COLORS} />
    </div>
  );
}

function ButtonsPage() {
  const VARIANTS = [
    { variant: 'default' as const, desc: 'Primary CTA — Emerald fill via --primary.' },
    { variant: 'secondary' as const, desc: 'Lower-emphasis — --secondary surface.' },
    { variant: 'outline' as const, desc: 'Bordered — --border and --background.' },
    { variant: 'ghost' as const, desc: 'No background — alpha fill on hover.' },
    { variant: 'destructive' as const, desc: 'Danger actions — Crimson via --destructive.' },
    { variant: 'link' as const, desc: 'Inline text action — underlines on hover.' },
  ];
  const SIZES = [
    { size: 'lg' as const, label: 'Large', spec: 'h-11 · px-8' },
    { size: 'default' as const, label: 'Default', spec: 'h-10 · px-4' },
    { size: 'sm' as const, label: 'Small', spec: 'h-9 · px-3' },
    { size: 'icon' as const, label: 'Icon', spec: 'h-10 · w-10' },
  ];

  return (
    <div>
      <PageHeader
        title="Buttons"
        description="Interactive action elements. Six variants for different action weights — all adapt to dark mode via semantic tokens. Focus rings use --ring (Emerald)."
        source="packages/ui/src/components/button.tsx"
      />
      <SubHeading first>Variants</SubHeading>
      <div className="divide-y divide-grey-100 mb-12">
        {VARIANTS.map((v) => (
          <div key={v.variant} className="flex items-center gap-6 py-5">
            <div className="w-36 shrink-0"><Button variant={v.variant}>{v.variant}</Button></div>
            <div className="flex-1">
              <span className="body-small text-grey-800">
                <code className="body-xs bg-grey-100 px-1.5 py-0.5 rounded mr-2">variant=&quot;{v.variant}&quot;</code>
                {v.desc}
              </span>
            </div>
          </div>
        ))}
      </div>

      <SubHeading>Sizes</SubHeading>
      <Demo className="flex flex-wrap items-end gap-8">
        {SIZES.map((s) => (
          <div key={s.size} className="flex flex-col items-center gap-3">
            <Button size={s.size}>{s.size === 'icon' ? '↗' : s.label}</Button>
            <div className="text-center">
              <p className="caption-disclaimer text-grey-800 font-medium">{s.label}</p>
              <p className="caption-disclaimer text-grey-400 tabular-nums mt-0.5">{s.spec}</p>
            </div>
          </div>
        ))}
      </Demo>

      <SubHeading>States</SubHeading>
      <Demo className="flex flex-wrap gap-3">
        <Button>Enabled</Button>
        <Button disabled>Disabled</Button>
        <Button variant="outline">Enabled</Button>
        <Button variant="outline" disabled>Disabled</Button>
        <Button variant="secondary">Enabled</Button>
        <Button variant="secondary" disabled>Disabled</Button>
      </Demo>

      <SubHeading>In context</SubHeading>
      <div className="space-y-4 mb-12">
        <div className="rounded-lg border border-grey-200 p-5">
          <p className="overline-text text-grey-500 mb-4">Registration CTA</p>
          <div className="flex gap-3"><Button>Register for Free</Button><Button variant="outline">Learn More</Button></div>
        </div>
        <div className="rounded-lg border border-grey-200 p-5">
          <p className="overline-text text-grey-500 mb-4">Destructive confirmation</p>
          <div className="flex gap-3"><Button variant="destructive">Cancel Registration</Button><Button variant="ghost">Keep my spot</Button></div>
        </div>
      </div>
    </div>
  );
}

function BadgePage() {
  const VARIANTS = [
    { variant: 'default' as const, desc: 'Default state — Emerald brand via --primary.' },
    { variant: 'secondary' as const, desc: 'Lower-emphasis label — --secondary surface.' },
    { variant: 'success' as const, desc: 'Positive / completed — --bg-success, --content-success.' },
    { variant: 'warning' as const, desc: 'Caution / pending — --bg-warning, --content-warning.' },
    { variant: 'destructive' as const, desc: 'Error / danger — --destructive (Crimson).' },
    { variant: 'outline' as const, desc: 'Minimal — border only, no fill.' },
  ];

  return (
    <div>
      <PageHeader
        title="Badge"
        description="Compact labels for statuses, categories, and counts. Six semantic variants mapped to the design token system."
        source="packages/ui/src/components/badge.tsx"
      />
      <SubHeading first>Variants</SubHeading>
      <div className="divide-y divide-grey-100 mb-12">
        {VARIANTS.map((v) => (
          <div key={v.variant} className="flex items-center gap-6 py-4">
            <div className="w-32 shrink-0"><Badge variant={v.variant}>{v.variant}</Badge></div>
            <span className="body-small text-grey-800">
              <code className="body-xs bg-grey-100 px-1.5 py-0.5 rounded mr-2">variant=&quot;{v.variant}&quot;</code>
              {v.desc}
            </span>
          </div>
        ))}
      </div>

      <SubHeading>In context — Webinar statuses</SubHeading>
      <div className="rounded-lg border border-grey-200 overflow-hidden mb-12">
        {[
          { title: 'Unlocking Your Peak Performance', host: 'Ken Honda', status: 'Live', variant: 'success' as const },
          { title: 'The Science of Deep Work', host: 'Cal Newport', status: 'Upcoming', variant: 'warning' as const },
          { title: 'Mindfulness for Leaders', host: 'Jon Kabat-Zinn', status: 'On Demand', variant: 'secondary' as const },
          { title: 'Quantum Mind Mastery', host: 'Vishen Lakhiani', status: 'Free', variant: 'outline' as const },
        ].map((item, i, arr) => (
          <div key={item.title} className={cn('flex items-center gap-3 p-4', i < arr.length - 1 && 'border-b border-grey-100')}>
            <div className="h-10 w-10 rounded-lg shrink-0 bg-emerald-50" />
            <div className="flex-1 min-w-0">
              <p className="body-small text-grey-900 truncate">{item.title}</p>
              <p className="body-xs text-grey-500">{item.host} · 45 min</p>
            </div>
            <Badge variant={item.variant}>{item.status}</Badge>
          </div>
        ))}
      </div>
    </div>
  );
}

function InputPage() {
  return (
    <div>
      <PageHeader
        title="Input"
        description="Styled text input field with ring focus state. Extends all native HTML input attributes. Use for single-line text, email, password, search, and number inputs."
        source="packages/ui/src/components/input.tsx"
      />

      <SubHeading first>Variants</SubHeading>
      <div className="space-y-6 max-w-md mb-12">
        <div>
          <p className="caption-disclaimer text-grey-500 mb-2 uppercase tracking-[0.08em]">Default</p>
          <Input placeholder="Enter webinar title…" />
        </div>
        <div>
          <p className="caption-disclaimer text-grey-500 mb-2 uppercase tracking-[0.08em]">With value</p>
          <Input defaultValue="The Science of Deep Work" />
        </div>
        <div>
          <p className="caption-disclaimer text-grey-500 mb-2 uppercase tracking-[0.08em]">Disabled</p>
          <Input placeholder="Not editable" disabled />
        </div>
        <div>
          <p className="caption-disclaimer text-grey-500 mb-2 uppercase tracking-[0.08em]">Password</p>
          <Input type="password" defaultValue="secret" />
        </div>
        <div>
          <p className="caption-disclaimer text-grey-500 mb-2 uppercase tracking-[0.08em]">Email</p>
          <Input type="email" placeholder="you@example.com" />
        </div>
        <div>
          <p className="caption-disclaimer text-grey-500 mb-2 uppercase tracking-[0.08em]">Number</p>
          <Input type="number" placeholder="0" />
        </div>
      </div>

      <SubHeading>In context — Registration form</SubHeading>
      <div className="rounded-lg border border-grey-200 p-6 max-w-md mb-12">
        <p className="title-bold-8 text-grey-950 mb-6">Register for webinar</p>
        <div className="space-y-4">
          <div>
            <label className="body-small text-grey-700 mb-1.5 block">Full name</label>
            <Input placeholder="Jane Smith" />
          </div>
          <div>
            <label className="body-small text-grey-700 mb-1.5 block">Email address</label>
            <Input type="email" placeholder="jane@example.com" />
          </div>
          <div>
            <label className="body-small text-grey-700 mb-1.5 block">Company (optional)</label>
            <Input placeholder="Acme Inc." />
          </div>
          <Button className="w-full">Register for Free</Button>
        </div>
      </div>
    </div>
  );
}

function CardPage() {
  return (
    <div>
      <PageHeader
        title="Card"
        description="Flexible container with header, content, and footer sub-components. Used for webinar listings, content summaries, and grouped information."
        source="packages/ui/src/components/card.tsx"
      />

      <SubHeading first>Anatomy</SubHeading>
      <div className="max-w-sm mb-12">
        <Card>
          <CardHeader>
            <CardTitle>Card Title</CardTitle>
            <CardDescription>Card description goes here — supporting detail for the title.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="body-small text-grey-700">Main card body content area. Can contain any element.</p>
          </CardContent>
          <CardFooter>
            <Button size="sm">Action</Button>
            <Button size="sm" variant="ghost" className="ml-2">Cancel</Button>
          </CardFooter>
        </Card>
      </div>

      <SubHeading>In context — Webinar cards</SubHeading>
      <div className="grid grid-cols-2 gap-4 mb-12">
        {[
          { title: 'Unlocking Your Peak Performance', host: 'Ken Honda', duration: '60 min', status: 'Live', v: 'success' as const },
          { title: 'The Science of Deep Work', host: 'Cal Newport', duration: '45 min', status: 'Upcoming', v: 'warning' as const },
        ].map((item) => (
          <Card key={item.title}>
            <CardHeader>
              <div className="flex items-center justify-between mb-2">
                <Badge variant={item.v}>{item.status}</Badge>
                <span className="body-xs text-grey-400">{item.duration}</span>
              </div>
              <CardTitle className="text-base leading-snug">{item.title}</CardTitle>
              <CardDescription>{item.host}</CardDescription>
            </CardHeader>
            <CardFooter>
              <Button size="sm" className="w-full">Register</Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      <SubHeading>Sub-components</SubHeading>
      <table className="w-full border-collapse mb-12">
        <thead>
          <tr className="border-b border-grey-200">
            <th className="overline-text text-grey-950 text-left py-3 pr-8">Component</th>
            <th className="overline-text text-grey-950 text-left py-3">Description</th>
          </tr>
        </thead>
        <tbody>
          {[
            { name: 'Card', desc: 'Root container — rounded-lg border bg-card shadow-xs' },
            { name: 'CardHeader', desc: 'Top section with flex-col space-y-1.5 p-6' },
            { name: 'CardTitle', desc: 'Heading element — text-2xl font-semibold' },
            { name: 'CardDescription', desc: 'Subtitle — text-sm text-muted-foreground' },
            { name: 'CardContent', desc: 'Body area — p-6 pt-0' },
            { name: 'CardFooter', desc: 'Bottom action area — flex items-center p-6 pt-0' },
          ].map((r) => (
            <tr key={r.name} className="border-b border-grey-100">
              <td className="py-3.5 pr-8">
                <code className="body-xs bg-grey-100 px-1.5 py-0.5 rounded">{r.name}</code>
              </td>
              <td className="body-small text-grey-700 py-3.5">{r.desc}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AvatarPage() {
  return (
    <div>
      <PageHeader
        title="Avatar"
        description="User representation — circular container with image and text fallback. Compose Avatar, AvatarImage, and AvatarFallback."
        source="packages/ui/src/components/avatar.tsx"
      />

      <SubHeading first>With fallback</SubHeading>
      <Demo className="flex flex-wrap items-center gap-6">
        {[
          { initials: 'KH', label: 'Ken Honda' },
          { initials: 'CN', label: 'Cal Newport' },
          { initials: 'VL', label: 'Vishen Lakhiani' },
          { initials: 'JK', label: 'Jon Kabat-Zinn' },
        ].map((a) => (
          <div key={a.initials} className="flex flex-col items-center gap-2">
            <Avatar>
              <AvatarFallback>{a.initials}</AvatarFallback>
            </Avatar>
            <p className="caption-disclaimer text-grey-500">{a.label}</p>
          </div>
        ))}
      </Demo>

      <SubHeading>Sizes</SubHeading>
      <p className="body text-grey-800 mb-6 max-w-2xl">
        Size is controlled by overriding the <code className="body-xs bg-grey-100 px-1.5 py-0.5 rounded">className</code> prop.
        The default is <code className="body-xs bg-grey-100 px-1.5 py-0.5 rounded">h-10 w-10</code>.
      </p>
      <Demo className="flex flex-wrap items-end gap-8">
        {[
          { cls: 'h-6 w-6', label: 'xs', spec: '24px' },
          { cls: 'h-8 w-8', label: 'sm', spec: '32px' },
          { cls: 'h-10 w-10', label: 'md (default)', spec: '40px' },
          { cls: 'h-12 w-12', label: 'lg', spec: '48px' },
          { cls: 'h-16 w-16', label: 'xl', spec: '64px' },
        ].map(({ cls, label, spec }) => (
          <div key={label} className="flex flex-col items-center gap-2">
            <Avatar className={cls}>
              <AvatarFallback className="text-xs">VL</AvatarFallback>
            </Avatar>
            <p className="caption-disclaimer text-grey-800 font-medium">{label}</p>
            <p className="caption-disclaimer text-grey-400 tabular-nums">{spec}</p>
          </div>
        ))}
      </Demo>

      <SubHeading>In context — Speaker row</SubHeading>
      <div className="space-y-3 mb-12">
        {[
          { name: 'Vishen Lakhiani', role: 'CEO, Mindvalley', initials: 'VL' },
          { name: 'Ken Honda', role: 'Author · Happiness Expert', initials: 'KH' },
          { name: 'Cal Newport', role: 'Author · Deep Work', initials: 'CN' },
        ].map((s) => (
          <div key={s.name} className="flex items-center gap-3 p-3 rounded-lg border border-grey-100">
            <Avatar>
              <AvatarFallback>{s.initials}</AvatarFallback>
            </Avatar>
            <div>
              <p className="body-small text-grey-900 font-medium">{s.name}</p>
              <p className="body-xs text-grey-500">{s.role}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ModalPage() {
  return (
    <div>
      <PageHeader
        title="Modal"
        description="Context-based modal dialog built with Trigger, Content, Header, Footer, Title, and Description sub-components. Backdrop click closes the modal."
        source="packages/ui/src/components/modal.tsx"
      />

      <SubHeading first>Interactive demo</SubHeading>
      <Demo>
        <div className="flex flex-wrap gap-4">
          <Modal>
            <ModalTrigger className="inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
              Open modal
            </ModalTrigger>
            <ModalContent>
              <ModalHeader>
                <ModalTitle>Register for webinar</ModalTitle>
                <ModalDescription>
                  Fill in your details to reserve your spot. You&apos;ll receive a confirmation email with the join link.
                </ModalDescription>
              </ModalHeader>
              <div className="space-y-4 py-4">
                <Input placeholder="Full name" />
                <Input type="email" placeholder="Email address" />
              </div>
              <ModalFooter>
                <Button>Register</Button>
              </ModalFooter>
            </ModalContent>
          </Modal>

          <Modal>
            <ModalTrigger className="inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-4 py-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground transition-colors">
              Destructive action
            </ModalTrigger>
            <ModalContent>
              <ModalHeader>
                <ModalTitle>Cancel registration?</ModalTitle>
                <ModalDescription>
                  You will lose your spot in this webinar. This action cannot be undone.
                </ModalDescription>
              </ModalHeader>
              <ModalFooter>
                <Button variant="destructive">Yes, cancel</Button>
                <Button variant="ghost">Keep my spot</Button>
              </ModalFooter>
            </ModalContent>
          </Modal>
        </div>
      </Demo>

      <SubHeading>Sub-components</SubHeading>
      <table className="w-full border-collapse mb-12">
        <thead>
          <tr className="border-b border-grey-200">
            <th className="overline-text text-grey-950 text-left py-3 pr-8">Component</th>
            <th className="overline-text text-grey-950 text-left py-3">Description</th>
          </tr>
        </thead>
        <tbody>
          {[
            { name: 'Modal', desc: 'Root provider — manages open state via context. Accepts optional `open` + `onOpenChange`.' },
            { name: 'ModalTrigger', desc: 'Button that opens the modal on click.' },
            { name: 'ModalContent', desc: 'Floating dialog — fixed inset-0 backdrop, max-w-lg content panel.' },
            { name: 'ModalHeader', desc: 'Header area — flex col, text-center on mobile.' },
            { name: 'ModalTitle', desc: 'Dialog heading — text-lg font-semibold.' },
            { name: 'ModalDescription', desc: 'Supporting text — text-sm text-muted-foreground.' },
            { name: 'ModalFooter', desc: 'Action row — flex items-center justify-end gap-2.' },
          ].map((r) => (
            <tr key={r.name} className="border-b border-grey-100">
              <td className="py-3.5 pr-8 w-44 shrink-0">
                <code className="body-xs bg-grey-100 px-1.5 py-0.5 rounded">{r.name}</code>
              </td>
              <td className="body-small text-grey-700 py-3.5">{r.desc}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ToastPage() {
  return (
    <div>
      <PageHeader
        title="Toast"
        description="Notification component with variant-based styling and an optional close button. Render inside a positioned container — typically a toast manager or fixed overlay."
        source="packages/ui/src/components/toast.tsx"
      />

      <SubHeading first>Variants</SubHeading>
      <div className="space-y-3 max-w-md mb-12">
        <div>
          <p className="caption-disclaimer text-grey-500 mb-2 uppercase tracking-[0.08em]">Default</p>
          <Toast>
            <p className="body-small font-medium">New webinar added</p>
            <p className="body-xs text-grey-500 mt-0.5">The Science of Deep Work is now available.</p>
          </Toast>
        </div>
        <div>
          <p className="caption-disclaimer text-grey-500 mb-2 uppercase tracking-[0.08em]">Success</p>
          <Toast variant="success">
            <p className="body-small font-medium">Registration confirmed</p>
            <p className="body-xs mt-0.5">Check your email for the join link.</p>
          </Toast>
        </div>
        <div>
          <p className="caption-disclaimer text-grey-500 mb-2 uppercase tracking-[0.08em]">Destructive</p>
          <Toast variant="destructive">
            <p className="body-small font-medium">Registration failed</p>
            <p className="body-xs mt-0.5">Please try again or contact support.</p>
          </Toast>
        </div>
      </div>

      <SubHeading>With close button</SubHeading>
      <div className="space-y-3 max-w-md mb-12">
        <Toast onClose={() => {}}>
          <p className="body-small font-medium">Webinar starts in 10 minutes</p>
          <p className="body-xs text-grey-500 mt-0.5">Unlocking Your Peak Performance · 3:00 PM</p>
        </Toast>
        <Toast variant="success" onClose={() => {}}>
          <p className="body-small font-medium">Spot reserved!</p>
          <p className="body-xs mt-0.5">You&apos;re registered for The Science of Deep Work.</p>
        </Toast>
      </div>

      <SubHeading>Token mapping</SubHeading>
      <table className="w-full border-collapse mb-12">
        <thead>
          <tr className="border-b border-grey-200">
            <th className="overline-text text-grey-950 text-left py-3 pr-8 w-28">Variant</th>
            <th className="overline-text text-grey-950 text-left py-3">Tokens</th>
          </tr>
        </thead>
        <tbody>
          {[
            { v: 'default', t: '--background, --foreground, --border' },
            { v: 'success', t: '--bg-success, --content-success, --border-success' },
            { v: 'destructive', t: '--destructive, --destructive-foreground, destructive/50' },
          ].map((r) => (
            <tr key={r.v} className="border-b border-grey-100">
              <td className="body-small text-grey-700 py-3.5 pr-8 font-medium">{r.v}</td>
              <td className="py-3.5">
                <code className="body-xs bg-grey-100 px-1.5 py-0.5 rounded">{r.t}</code>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ── Main layout ─────────────────────────────────────────────────────────────── */

export function DesignSystemLayout() {
  const [page, setPage] = useState<Page>('color-primitives');
  const mainRef = useRef<HTMLElement>(null);

  function navigate(p: Page) {
    setPage(p);
    mainRef.current?.scrollTo({ top: 0 });
  }

  return (
    <div className="flex h-full overflow-hidden antialiased [&_code]:[font-family:inherit]">
      {/* Sidebar */}
      <aside className="w-56 shrink-0 border-r border-grey-200 bg-grey-50 flex flex-col overflow-y-auto">
        <div className="px-5 py-5 border-b border-grey-200">
          <p className="title-bold-8 text-grey-950 leading-none tracking-tight">BlinkWebinars DS</p>
        </div>
        <nav className="flex-1 py-5 px-3 space-y-6" aria-label="Design system pages">
          {SIDEBAR_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="overline-text text-grey-950 px-2 mb-2">{group.label}</p>
              <ul className="space-y-0.5">
                {group.items.map((item) => (
                  <li key={item.id}>
                    <button
                      onClick={() => navigate(item.id)}
                      className={cn(
                        'w-full text-left px-2 py-2 min-h-10 body-small rounded-md',
                        'transition-[color,background-color,transform] active:scale-[0.96]',
                        page === item.id
                          ? 'bg-grey-100 text-grey-950 font-medium'
                          : 'text-grey-500 hover:text-grey-900 hover:bg-grey-50',
                      )}
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </aside>

      {/* Main content */}
      <main ref={mainRef} className="flex-1 overflow-y-auto">
        <div className="py-12 px-16">
          {page === 'color-primitives'       && <ColorPrimitivesPage />}
          {page === 'spacing'                && <SpacingPage />}
          {page === 'layout'                 && <LayoutPage />}
          {page === 'shape-elevation'        && <ShapeElevationPage />}
          {page === 'typography'             && <TypographyPage />}
          {page === 'semantic-colors'        && <SemanticColorsPage />}
          {page === 'brand-semantic-colors'  && <BrandSemanticColorsPage />}
          {page === 'buttons'                && <ButtonsPage />}
          {page === 'badge'                  && <BadgePage />}
          {page === 'input'                  && <InputPage />}
          {page === 'card'                   && <CardPage />}
          {page === 'avatar'                 && <AvatarPage />}
          {page === 'modal'                  && <ModalPage />}
          {page === 'toast'                  && <ToastPage />}
        </div>
      </main>
    </div>
  );
}
