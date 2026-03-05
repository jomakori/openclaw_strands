import { SpringOptions } from "framer-motion";

/**
 * Spring physics presets for Framer Motion.
 * These presets provide consistent animation feels across the app.
 */
export const springPresets = {
  /** Gentle, subtle spring for small UI interactions */
  gentle: {
    stiffness: 200,
    damping: 25,
    mass: 0.5,
  } as SpringOptions,
  /** Smooth, natural feeling for most transitions */
  smooth: {
    stiffness: 300,
    damping: 30,
    mass: 0.5,
  } as SpringOptions,
  /** Snappy, responsive spring for quick feedback */
  snappy: {
    stiffness: 500,
    damping: 30,
    mass: 0.3,
  } as SpringOptions,
  /** Bouncy, playful spring for attention-grabbing animations */
  bouncy: {
    stiffness: 400,
    damping: 15,
    mass: 0.8,
  } as SpringOptions,
  /** Slow, deliberate spring for heavy elements */
  slow: {
    stiffness: 150,
    damping: 25,
    mass: 1,
  } as SpringOptions,
  /** Almost no spring – near‑linear motion */
  linear: {
    stiffness: 1000,
    damping: 100,
    mass: 1,
  } as SpringOptions,
};

/**
 * Type of spring preset keys.
 */
export type SpringPreset = keyof typeof springPresets;

/**
 * Get spring configuration by preset name.
 * Falls back to 'smooth' if preset not found.
 */
export function getSpring(preset: SpringPreset = "smooth"): SpringOptions {
  return springPresets[preset] || springPresets.smooth;
}

/**
 * Create a custom spring configuration with optional overrides.
 */
export function createSpring(
  basePreset: SpringPreset = "smooth",
  overrides: Partial<SpringOptions> = {},
): SpringOptions {
  return { ...getSpring(basePreset), ...overrides };
}

/**
 * Common spring configurations for specific UI components.
 */
export const componentSprings = {
  /** Bottom sheet drag‑and‑snap spring */
  bottomSheet: createSpring("smooth", { stiffness: 350, damping: 35 }),
  /** Tag web canvas pan/zoom spring */
  canvas: createSpring("smooth", { stiffness: 300, damping: 30 }),
  /** Search tray pull‑to‑reveal spring */
  searchTray: createSpring("snappy", { stiffness: 400, damping: 30 }),
  /** Modal entrance/exit spring */
  modal: createSpring("bouncy", { stiffness: 450, damping: 25 }),
  /** Button tap feedback spring */
  button: createSpring("snappy", { stiffness: 600, damping: 30 }),
  /** Strand card hover spring */
  card: createSpring("gentle", { stiffness: 250, damping: 20 }),
};

/**
 * Utility to convert a duration‑based transition to a spring‑based one.
 * Useful when you want to replace CSS transitions with springs.
 */
export function toSpringTransition(
  preset: SpringPreset = "smooth",
  overrides?: Partial<SpringOptions>,
) {
  return {
    type: "spring" as const,
    ...getSpring(preset),
    ...overrides,
  };
}

/**
 * Hook‑like utility (for use outside React) to compute spring values over time.
 * This is a simplified simulation for non‑React contexts.
 */
export function simulateSpring(
  from: number,
  to: number,
  config: SpringOptions,
  progress: number, // 0 to 1
): number {
  const { stiffness = 300, damping = 30, mass = 0.5 } = config;
  // Simplified spring simulation (not physically accurate)
  const delta = to - from;
  const tension = stiffness / 1000;
  const friction = damping / 100;
  const velocity = tension * delta - friction * progress;
  return from + delta * progress + velocity * progress * (1 - progress);
}
