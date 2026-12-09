import type { CSSProperties } from 'react';
import type { Theme } from './types';

export const DEFAULT_CUSTOM_THEME_COLOR = '#292a2d';

export function normalizeTheme(value: unknown): Theme {
  return value === 'dark' || value === 'custom' ? value : 'light';
}

export function nextTheme(theme: Theme): Theme {
  return theme === 'light' ? 'dark' : theme === 'dark' ? 'custom' : 'light';
}

export function isThemeColor(value: unknown): value is string {
  return typeof value === 'string' && /^#[\da-f]{6}$/i.test(value);
}

export function normalizeThemeColor(value: unknown): string {
  return isThemeColor(value) ? value.toLowerCase() : DEFAULT_CUSTOM_THEME_COLOR;
}

function rgb(color: string): number[] {
  return [1, 3, 5].map((offset) => parseInt(color.slice(offset, offset + 2), 16));
}

function luminance(color: string): number {
  const channels = rgb(color).map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return channels[0]! * 0.2126 + channels[1]! * 0.7152 + channels[2]! * 0.0722;
}

function mix(background: string, foreground: string, amount: number): string {
  const bg = rgb(background);
  return `#${rgb(foreground).map((channel, index) =>
    Math.round(bg[index]! * (1 - amount) + channel * amount).toString(16).padStart(2, '0')).join('')}`;
}

export function themeContrast(a: string, b: string): number {
  const first = luminance(a);
  const second = luminance(b);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

export function getThemeAppearance(theme: Theme, color?: unknown): { className: string; style?: CSSProperties } {
  if (theme !== 'custom') return { className: `powerful-${theme}` };
  const background = normalizeThemeColor(color);
  const dark = themeContrast(background, '#ffffff') >= themeContrast(background, '#000000');
  const foreground = dark ? '#ffffff' : '#000000';
  // Move surfaces away from the foreground so they retain at least the background's contrast.
  const surface = mix(background, dark ? '#000000' : '#ffffff', 0.08);
  const surface2 = mix(background, dark ? '#000000' : '#ffffff', 0.15);
  let muted = foreground;
  for (let amount = 0.60; amount <= 1; amount += 0.05) {
    const candidate = mix(background, foreground, amount);
    if (themeContrast(background, candidate) >= 4.5) { muted = candidate; break; }
  }
  return {
    className: `powerful-${dark ? 'dark' : 'light'} powerful-custom`,
    style: {
      '--custom-bg': background,
      '--custom-fg': foreground,
      '--custom-muted': muted,
      '--custom-surface': surface,
      '--custom-surface-2': surface2,
    } as CSSProperties,
  };
}
