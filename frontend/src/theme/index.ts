// ═══════════════════════════════════════════════════════════════════════════
// PREMIUM SWISS BANK THEME - Professional Finance App Design System
// ═══════════════════════════════════════════════════════════════════════════

export const colors = {
  // Primary brand colors
  primary: {
    main: '#0D2B3E',      // Deep navy - trust & stability
    light: '#1A4A6E',
    dark: '#061621',
    contrast: '#FFFFFF',
  },
  
  // Secondary accent
  accent: {
    gold: '#C4A962',       // Premium gold accent
    goldLight: '#D4C08A',
    goldDark: '#A08942',
  },
  
  // Semantic colors
  success: {
    main: '#1B7F4E',       // Muted green - income
    light: '#E8F5EE',
    dark: '#0F5C36',
  },
  
  danger: {
    main: '#B8383B',       // Muted red - expenses
    light: '#FBEAEA',
    dark: '#8A2A2D',
  },
  
  warning: {
    main: '#C4872C',
    light: '#FEF6E8',
    dark: '#8A5F1E',
  },
  
  // Neutral palette
  neutral: {
    white: '#FFFFFF',
    offWhite: '#FAFBFC',
    lightest: '#F4F6F8',
    lighter: '#E8ECF0',
    light: '#D1D8E0',
    medium: '#9AABB8',
    dark: '#5C6E7C',
    darker: '#3A4A56',
    darkest: '#1E2832',
    black: '#0A1014',
  },
  
  // Background layers
  background: {
    primary: '#FAFBFC',
    secondary: '#FFFFFF',
    tertiary: '#F4F6F8',
    card: '#FFFFFF',
    elevated: '#FFFFFF',
  },
  
  // Text hierarchy
  text: {
    primary: '#1E2832',
    secondary: '#5C6E7C',
    tertiary: '#9AABB8',
    inverse: '#FFFFFF',
    link: '#0D2B3E',
  },
  
  // Border colors
  border: {
    light: '#E8ECF0',
    medium: '#D1D8E0',
    dark: '#9AABB8',
  },
};

export const typography = {
  // Font families
  fontFamily: {
    regular: 'System',
    medium: 'System',
    semibold: 'System',
    bold: 'System',
  },
  
  // Font sizes
  fontSize: {
    xs: 11,
    sm: 13,
    base: 15,
    md: 17,
    lg: 20,
    xl: 24,
    '2xl': 28,
    '3xl': 34,
    '4xl': 42,
  },
  
  // Font weights
  fontWeight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
  
  // Line heights
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
  
  // Letter spacing
  letterSpacing: {
    tight: -0.5,
    normal: 0,
    wide: 0.5,
    wider: 1,
  },
};

export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
  '5xl': 64,
};

export const borderRadius = {
  none: 0,
  xs: 4,
  sm: 6,
  md: 8,
  base: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  full: 9999,
};

export const shadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  sm: {
    shadowColor: '#0A1014',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#0A1014',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  lg: {
    shadowColor: '#0A1014',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  xl: {
    shadowColor: '#0A1014',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
};

export const animation = {
  duration: {
    instant: 100,
    fast: 200,
    normal: 300,
    slow: 500,
  },
};

// Theme object export
export const theme = {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
  animation,
};

export type Theme = typeof theme;
export default theme;
