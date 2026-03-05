// Design tokens for Strands UI
// These tokens are used in both CSS (via CSS variables) and JavaScript

export const theme = {
  colors: {
    // Background
    background: "hsl(220 14% 9%)",
    surface: "hsl(220 14% 12%)",
    surfaceLight: "hsl(220 14% 16%)",
    surfaceDark: "hsl(220 14% 6%)",

    // Text
    textPrimary: "hsl(0 0% 98%)",
    textSecondary: "hsl(220 5% 70%)",
    textTertiary: "hsl(220 5% 50%)",

    // Primary
    primary: "hsl(210 100% 60%)",
    primaryLight: "hsl(210 100% 70%)",
    primaryDark: "hsl(210 100% 50%)",

    // Accent
    accent: "hsl(280 80% 65%)",

    // Semantic
    success: "hsl(145 70% 50%)",
    warning: "hsl(40 100% 60%)",
    danger: "hsl(0 85% 60%)",

    // Border
    border: "hsl(220 14% 20%)",
    borderLight: "hsl(220 14% 25%)",
    borderDark: "hsl(220 14% 15%)",
  },

  spacing: {
    xs: "0.25rem",
    sm: "0.5rem",
    md: "1rem",
    lg: "1.5rem",
    xl: "2rem",
    "2xl": "3rem",
    "3xl": "4rem",
  },

  borderRadius: {
    sm: "0.375rem",
    md: "0.75rem",
    lg: "1rem",
    xl: "1.5rem",
    full: "9999px",
  },

  shadows: {
    sm: "0 1px 3px rgba(0, 0, 0, 0.3)",
    md: "0 4px 24px rgba(0, 0, 0, 0.5)",
    lg: "0 12px 48px rgba(0, 0, 0, 0.7)",
    inner: "inset 0 2px 8px rgba(0, 0, 0, 0.3)",
  },

  typography: {
    fontFamily: {
      sans: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      mono: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
    },
    fontSize: {
      xs: "0.75rem",
      sm: "0.875rem",
      base: "1rem",
      lg: "1.125rem",
      xl: "1.25rem",
      "2xl": "1.5rem",
      "3xl": "1.875rem",
      "4xl": "2.25rem",
    },
    fontWeight: {
      normal: "400",
      medium: "500",
      semibold: "600",
      bold: "700",
    },
    lineHeight: {
      tight: "1.25",
      normal: "1.5",
      relaxed: "1.75",
    },
  },

  animations: {
    durations: {
      fast: "150ms",
      normal: "300ms",
      slow: "500ms",
    },
    easings: {
      easeInOut: "cubic-bezier(0.4, 0, 0.2, 1)",
      easeOut: "cubic-bezier(0, 0, 0.2, 1)",
      easeIn: "cubic-bezier(0.4, 0, 1, 1)",
      spring: "cubic-bezier(0.175, 0.885, 0.32, 1.275)",
    },
  },

  zIndex: {
    base: "0",
    overlay: "10",
    dropdown: "20",
    sticky: "30",
    modal: "40",
    popover: "50",
    toast: "60",
    tooltip: "70",
  },

  breakpoints: {
    xs: "320px",
    sm: "640px",
    md: "768px",
    lg: "1024px",
    xl: "1280px",
    "2xl": "1536px",
  },
} as const;

export type Theme = typeof theme;
export type ColorKey = keyof typeof theme.colors;
export type SpacingKey = keyof typeof theme.spacing;
export type BreakpointKey = keyof typeof theme.breakpoints;

// Helper to generate CSS custom properties
export function generateThemeCSS(): string {
  const lines: string[] = [":root {"];

  // Colors
  Object.entries(theme.colors).forEach(([key, value]) => {
    lines.push(`  --color-${key}: ${value};`);
  });

  // Spacing
  Object.entries(theme.spacing).forEach(([key, value]) => {
    lines.push(`  --spacing-${key}: ${value};`);
  });

  // Border radius
  Object.entries(theme.borderRadius).forEach(([key, value]) => {
    lines.push(`  --radius-${key}: ${value};`);
  });

  // Shadows
  Object.entries(theme.shadows).forEach(([key, value]) => {
    lines.push(`  --shadow-${key}: ${value};`);
  });

  lines.push("}");
  return lines.join("\n");
}

// Utility to get CSS variable
export function cssVar(name: string): string {
  return `var(--${name})`;
}

// Color utility
export function color(key: ColorKey): string {
  return cssVar(`color-${key}`);
}

// Spacing utility
export function spacing(key: SpacingKey): string {
  return cssVar(`spacing-${key}`);
}
