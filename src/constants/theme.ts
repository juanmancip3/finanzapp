export const Colors = {
  // Backgrounds
  background: '#0A0A0F',
  surface: '#1C1C2E',
  surfaceLight: '#252540',
  surfaceElevated: '#2A2A45',
  
  // Primary accent (blue-violet gradient)
  primary: '#6C5CE7',
  primaryLight: '#A29BFE',
  primaryDark: '#5A4BD1',
  
  // Secondary
  secondary: '#00D2FF',
  secondaryLight: '#7EFCF6',
  
  // Semantic
  success: '#00E676',
  successLight: '#69F0AE',
  danger: '#FF5252',
  dangerLight: '#FF8A80',
  warning: '#FFD740',
  warningLight: '#FFE57F',
  
  // Text
  text: '#FFFFFF',
  textSecondary: '#A0A0B8',
  textTertiary: '#6C6C80',
  textInverse: '#0A0A0F',
  
  // UI
  border: '#2E2E48',
  borderLight: '#3A3A55',
  overlay: 'rgba(0, 0, 0, 0.5)',
  cardGlass: 'rgba(28, 28, 46, 0.8)',
  
  // Categories
  categories: {
    food: '#FF6B6B',
    transport: '#4ECDC4',
    home: '#45B7D1',
    entertainment: '#96CEB4',
    health: '#FFEAA7',
    education: '#DDA0DD',
    shopping: '#FF9FF3',
    services: '#54A0FF',
    savings: '#5F27CD',
    other: '#A0A0B8',
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  full: 9999,
};

export const FontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 28,
  xxxl: 34,
  hero: 48,
};

export const FontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  heavy: '800' as const,
};

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#6C5CE7',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
};
