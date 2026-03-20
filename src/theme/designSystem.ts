import { StyleSheet, Dimensions } from "react-native";

const { width, height } = Dimensions.get('window');

// Color Palette
export const colors = {
  // Primary Colors - Red Theme
  primary: {
    50: '#fef2f2',
    100: '#fee2e2',
    500: '#ef4444',
    600: '#dc2626',
    700: '#b91c1c',
  },
  
  // Background Colors - White Theme
  background: {
    primary: '#ffffff',
    secondary: '#f8fafc',
    tertiary: '#f1f5f9',
    quaternary: '#e2e8f0',
    card: '#ffffff',
  },
  
  // Text Colors
  text: {
    primary: '#1e293b',
    secondary: '#475569',
    tertiary: '#64748b',
    quaternary: '#94a3b8',
    inverse: '#ffffff',
  },
  
  // Status Colors
  status: {
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
    info: '#3b82f6',
  },
  
  // Border Colors
  border: {
    primary: '#e2e8f0',
    secondary: '#cbd5e1',
    tertiary: '#94a3b8',
    focus: '#ef4444',
  },
  
  // Shadow Colors
  shadow: {
    light: 'rgba(0, 0, 0, 0.05)',
    medium: 'rgba(0, 0, 0, 0.1)',
    heavy: 'rgba(0, 0, 0, 0.15)',
  },
};

// Typography
export const typography = {
  // Font Families
  families: {
    primary: 'System',
    mono: 'Monospace',
  },
  
  // Font Sizes
  sizes: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
  },
  
  // Font Weights
  weights: {
    light: '300' as const,
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
  },
  
  // Line Heights
  lineHeights: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
};

// Spacing
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
  '6xl': 64,
};

// Border Radius
export const borderRadius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 20,
  '3xl': 24,
  full: 9999,
};

// Shadows
export const shadows = {
  none: 'none',
  sm: {
    shadowColor: colors.shadow.light,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.5,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: colors.shadow.medium,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    elevation: 4,
  },
  lg: {
    shadowColor: colors.shadow.heavy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
  xl: {
    shadowColor: colors.shadow.heavy,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 16,
  },
};

// Component Styles
export const components = StyleSheet.create({
  // Card Component
  card: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius['2xl'],
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border.primary,
    ...shadows.sm,
  },
  
  cardLarge: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius['2xl'],
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border.primary,
    ...shadows.md,
  },
  
  // Button Styles
  button: {
    backgroundColor: colors.primary[500],
    borderRadius: borderRadius.xl,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  
  buttonSecondary: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.primary[500],
    borderRadius: borderRadius.xl,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  buttonGhost: {
    backgroundColor: 'transparent',
    borderRadius: borderRadius.xl,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  // Input Styles
  input: {
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.primary,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    color: colors.text.primary,
    fontSize: typography.sizes.base,
  },
  
  inputFocused: {
    borderColor: colors.border.focus,
  },
  
  // Text Styles
  heading1: {
    fontSize: typography.sizes['4xl'],
    fontWeight: '700' as const,
    color: colors.text.primary,
    lineHeight: typography.lineHeights.tight,
  },
  
  heading2: {
    fontSize: typography.sizes['3xl'],
    fontWeight: '700' as const,
    color: colors.text.primary,
    lineHeight: typography.lineHeights.tight,
  },
  
  heading3: {
    fontSize: typography.sizes['2xl'],
    fontWeight: '600' as const,
    color: colors.text.primary,
    lineHeight: typography.lineHeights.tight,
  },
  
  heading4: {
    fontSize: typography.sizes.xl,
    fontWeight: '600' as const,
    color: colors.text.primary,
    lineHeight: typography.lineHeights.normal,
  },
  
  body1: {
    fontSize: typography.sizes.base,
    fontWeight: '400' as const,
    color: colors.text.secondary,
    lineHeight: typography.lineHeights.normal,
  },
  
  body2: {
    fontSize: typography.sizes.sm,
    fontWeight: '400' as const,
    color: colors.text.tertiary,
    lineHeight: typography.lineHeights.normal,
  },
  
  caption: {
    fontSize: typography.sizes.xs,
    fontWeight: '400' as const,
    color: colors.text.quaternary,
    lineHeight: typography.lineHeights.normal,
  },
  
  // Avatar Styles
  avatarSmall: {
    width: 32,
    height: 32,
    borderRadius: borderRadius.full,
  },
  
  avatarMedium: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.full,
  },
  
  avatarLarge: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.full,
  },
  
  avatarXLarge: {
    width: 120,
    height: 120,
    borderRadius: borderRadius.full,
  },
});

// Layout Constants
export const layout = {
  screenWidth: width,
  screenHeight: height,
  safeArea: {
    top: 50,
    bottom: 20,
  },
  container: {
    padding: spacing.lg,
  },
};

// Animation Durations
export const animations = {
  fast: 150,
  normal: 300,
  slow: 500,
};

// Z-Index Values
export const zIndex = {
  background: -1,
  normal: 0,
  overlay: 10,
  modal: 20,
  toast: 30,
  tooltip: 40,
};
