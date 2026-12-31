/**
 * Shared design values.
 *
 * - Components use these instead of raw numbers or hex colors. One-off artwork sizes are fine inline.
 * - Add a value only when a second place needs it.
 * - Name by role where there is one (`accent`, `ScreenPadding`), by size where there isn't (`Spacing.sm`).
 */

import { Platform } from 'react-native';

export const Colors = {
  light: {
    // Based on Radix -  Accent: #3D63DD; Gray: #8B8D98
    text: '#000000', // Black
    textSecondary: '#1E1F24', // Radix gray-12
    accent: '#3D63DD', // Radix accent-9
    onAccent: '#ffffff', // White, for text on accent

    background: '#ffffff',
    backgroundElement: '#EFF0F3', // Radix gray-3
    backgroundHovered: '#E7E8EC', // Radix gray-4
    backgroundSelected: '#E0E1E6', // Radix gray-5
  },
  dark: {
    // Based on Radix -  Accent: #3D63DD; Gray: #8B8D98
    text: '#ffffff', // White
    textSecondary: '#EEEEF0', // Radix gray-12
    accent: '#3D63DD', // Radix accent-9
    onAccent: '#ffffff', // White, for text on accent

    background: '#111111',
    backgroundElement: '#222325', // Radix gray-3
    backgroundHovered: '#292A2E', // Radix gray-4
    backgroundSelected: '#303136', // Radix gray-5
  },
} as const;
export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

/** Weights used on Android must be listed under the `expo-font` plugin in app.json. */
export const FontFamily = 'Inter';

export const TextStyles = {
  title: {
    fontFamily: FontFamily,
    fontSize: 48,
    lineHeight: 52,
    fontWeight: 600,
  },
  subtitle: {
    fontFamily: FontFamily,
    fontSize: 32,
    lineHeight: 44,
    fontWeight: 600,
  },
  default: {
    fontFamily: FontFamily,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: 500,
  },
  small: {
    fontFamily: FontFamily,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: 500,
  },
  smallBold: {
    fontFamily: FontFamily,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: 700,
  },
  link: { fontFamily: FontFamily, fontSize: 14, lineHeight: 30 },
} as const;
export type TextType = keyof typeof TextStyles;

export const Spacing = {
  xxs: 2,
  xs: 4, // icon to label
  sm: 8, // inside small components
  md: 12, // compact rows and cells
  lg: 16, // cards, default gap
  xl: 24, // roomy cards, screen edges
  xxl: 32, // between sections
  xxxl: 48,
  huge: 64, // page top and bottom
} as const;

export const Radius = {
  sm: 8,
  md: 16,
  lg: 24,
  full: 9999, // pills and circles
} as const;

export const ScreenPadding = Spacing.xl;
export const PressedOpacity = 0.7;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
