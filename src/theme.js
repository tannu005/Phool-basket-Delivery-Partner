export const colors = {
  primary: '#1C1C1E', // Premium Matte Charcoal
  gradientPrimary: ['#3A3A3C', '#1C1C1E'], // Sophisticated dark gradient
  primaryDark: '#000000',
  secondary: '#D4AF37', // Elegant Metallic Gold for accents/earnings
  background: '#F2F2F7', // Clean, premium light gray
  card: '#FFFFFF', // Crisp white
  text: '#1C1C1E', // High contrast dark text
  textSecondary: '#8E8E93', // Refined gray for secondary info
  border: '#E5E5EA', // Subtle borders
  error: '#FF3B30',
  success: '#34C759',
  warning: '#FF9500',
  shadow: '#000000'
};

export const spacing = {
  xs: 6,
  sm: 12,
  md: 20,
  lg: 28,
  xl: 36,
  xxl: 48,
};

export const radius = {
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  round: 999,
};

// Refined, subtle shadows for a premium floating card effect
export const shadows = {
  card: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  glow: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  }
};
