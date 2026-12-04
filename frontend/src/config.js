export const config = {
  api: {
    baseUrl: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  },
  colors: {
    primary: import.meta.env.VITE_PRIMARY_COLOR || '#6366f1',
    primaryDark: import.meta.env.VITE_PRIMARY_DARK || '#4f46e5',
    secondary: import.meta.env.VITE_SECONDARY_COLOR || '#22c55e',
    error: import.meta.env.VITE_ERROR_COLOR || '#ef4444',
    warning: import.meta.env.VITE_WARNING_COLOR || '#f59e0b',
    success: import.meta.env.VITE_SUCCESS_COLOR || '#22c55e',
    textPrimary: import.meta.env.VITE_TEXT_PRIMARY || '#1a1a1a',
    textSecondary: import.meta.env.VITE_TEXT_SECONDARY || '#525252',
    textTertiary: import.meta.env.VITE_TEXT_TERTIARY || '#a3a3a3',
    backgroundPrimary: import.meta.env.VITE_BACKGROUND_PRIMARY || '#ffffff',
    backgroundSecondary: import.meta.env.VITE_BACKGROUND_SECONDARY || '#f5f5f5',
    borderColor: import.meta.env.VITE_BORDER_COLOR || '#e5e5e5',
    borderHover: import.meta.env.VITE_BORDER_HOVER || '#d4d4d4',
  },
};