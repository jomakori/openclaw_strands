import { useMemo } from "react";
import { SpringOptions } from "framer-motion";
import {
  SpringPreset,
  getSpring,
  createSpring,
  componentSprings,
  toSpringTransition,
} from "@utils/spring";

/**
 * Hook for spring animations with preset configurations.
 * Provides a simple interface to use Framer Motion springs with consistent presets.
 *
 * @example
 *   const springProps = useSpring('bouncy');
 *   <motion.div animate={{ scale: 1 }} transition={springProps} />
 *
 * @example with custom overrides
 *   const springProps = useSpring('smooth', { stiffness: 400 });
 */
export function useSpring(
  preset: SpringPreset = "smooth",
  overrides?: Partial<SpringOptions>,
): SpringOptions {
  return useMemo(() => createSpring(preset, overrides), [preset, overrides]);
}

/**
 * Hook for component-specific spring configurations.
 * Uses pre-defined springs for common UI components.
 *
 * @example
 *   const spring = useComponentSpring('modal');
 *   <motion.div transition={spring} />
 */
export function useComponentSpring(
  component: keyof typeof componentSprings,
): SpringOptions {
  return useMemo(() => componentSprings[component], [component]);
}

/**
 * Hook for creating a spring transition object suitable for Framer Motion's `transition` prop.
 *
 * @param preset - Spring preset name
 * @param overrides - Additional spring options
 * @returns A transition object with type 'spring'
 */
export function useSpringTransition(
  preset: SpringPreset = "smooth",
  overrides?: Partial<SpringOptions>,
) {
  return useMemo(
    () => toSpringTransition(preset, overrides),
    [preset, overrides],
  );
}

/**
 * Hook for staggered spring animations (e.g., list items).
 * Returns an array of spring transitions with incremental delays.
 *
 * @param count - Number of items to stagger
 * @param preset - Spring preset name
 * @param baseDelay - Base delay between items in seconds
 * @param itemDelay - Additional delay per item in seconds
 * @returns Array of transition objects
 */
export function useStaggeredSprings(
  count: number,
  preset: SpringPreset = "smooth",
  baseDelay: number = 0.1,
  itemDelay: number = 0.05,
): SpringOptions[] {
  return useMemo(() => {
    const spring = getSpring(preset);
    return Array.from({ length: count }, (_, i) => ({
      ...spring,
      delay: baseDelay + i * itemDelay,
    }));
  }, [count, preset, baseDelay, itemDelay]);
}

/**
 * Hook for spring-based gesture responses (drag, hover, tap).
 * Returns spring configurations for gesture states.
 *
 * @param preset - Base spring preset
 * @returns Object with spring configs for different gesture states
 */
export function useGestureSprings(preset: SpringPreset = "smooth") {
  const baseSpring = useSpring(preset);

  return useMemo(
    () => ({
      idle: baseSpring,
      dragging: { ...baseSpring, stiffness: 200, damping: 25 },
      hovering: { ...baseSpring, stiffness: 400, damping: 30 },
      tapping: { ...baseSpring, stiffness: 600, damping: 35 },
    }),
    [baseSpring],
  );
}

/**
 * Hook for spring-based page transitions (enter/exit).
 * Returns spring configurations for route animations.
 *
 * @param preset - Spring preset name
 * @returns Object with enter and exit spring configs
 */
export function usePageTransitionSpring(preset: SpringPreset = "smooth") {
  const spring = useSpring(preset);

  return useMemo(
    () => ({
      enter: {
        ...spring,
        stiffness: 300,
        damping: 30,
      },
      exit: {
        ...spring,
        stiffness: 250,
        damping: 35,
      },
    }),
    [spring],
  );
}

/**
 * Hook for spring-based value interpolation.
 * Returns a function that can interpolate between two values based on spring physics.
 * Useful for custom animations not covered by Framer Motion.
 *
 * @param preset - Spring preset name
 * @returns Interpolation function
 */
export function useSpringInterpolation(preset: SpringPreset = "smooth") {
  const spring = useSpring(preset);

  return useMemo(
    () => (from: number, to: number, progress: number) => {
      // Simplified spring interpolation (not physically accurate)
      const delta = to - from;
      const { stiffness = 300, damping = 30 } = spring;
      const tension = stiffness / 1000;
      const friction = damping / 100;
      const velocity = tension * delta - friction * progress;
      return from + delta * progress + velocity * progress * (1 - progress);
    },
    [spring],
  );
}
