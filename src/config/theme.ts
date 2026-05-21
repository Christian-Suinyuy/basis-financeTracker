export const colors = {
  primary: '#6C63FF',
  secondary: '#4ECDC4',
  success: '#2ECC71',
  warning: '#F39C12',
  danger: '#E74C3C',
  income: '#2ECC71',
  expense: '#E74C3C',
  background: {
    light: '#F8F9FA',
    dark: '#121212',
  },
  surface: {
    light: '#FFFFFF',
    dark: '#1E1E1E',
  },
  text: {
    primary: { light: '#1A1A2E', dark: '#F8F9FA' },
    secondary: { light: '#6C757D', dark: '#ADB5BD' },
  },
  border: {
    light: '#E9ECEF',
    dark: '#2C2C2C',
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const typography = {
  sizes: { xs: 12, sm: 14, md: 16, lg: 18, xl: 24, xxl: 32 },
  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
};
