// src/theme/colors.ts
export const colors = {
  // Primary colors
  primary: {
    light: "#E4EFFF", // Light cyan/teal
    default: "#2861E2", // Vibrant teal
    dark: "#154CCA", // Darker teal
  },
  
  // Secondary colors
  secondary: {
    light: "#64748b",
    default: "#1e293b",
    dark: "#0f172a",
  },
  
  // Background colors
  background: {
    light: "#ffffff",
    medium: "#fcfdfd",
    default: "#fafafa",
    dark: "#f5f5f5",
    darker: "#ededed",
  },
  
  // Text colors
  text: {
    light: "#64748b",
    default: "#0f172a",
    dark: "#1e293b",
  },
  
  // Border colors
  border: {
    light: "#f1f5f9",
    default: "#e2e8f0",
    dark: "#cbd5e1",
  },
  
  // Success colors
  success: {
    light: "#dcfce7",
    default: "#22c55e",
    dark: "#16a34a",
  },
  
  // Warning colors
  warning: {
    light: "#fef3c7",
    default: "#f59e0b",
    dark: "#d97706",
  },
  
  // Error colors
  error: {
    light: "#fee2e2",
    default: "#ef4444",
    dark: "#dc2626",
  },
  
  // Info colors
  info: {
    light: "#dbeafe",
    default: "#3b82f6",
    dark: "#2563eb",
  },
  
  // Muted colors (for subtle elements)
  muted: {
    light: "#f9fafb",
    medium: "#ababac",
    default: "#9ca3af",
    dark: "#6b7280",
  },
  
  // Legacy compatibility
  primaryDark: "#4338ca",
  primaryLight: "#6366f1",
} as const;

export type Colors = typeof colors;
