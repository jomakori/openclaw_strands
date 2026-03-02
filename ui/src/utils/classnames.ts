import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility for conditionally joining CSS class names with Tailwind CSS merge support.
 * This function combines `clsx` and `tailwind-merge` to avoid class conflicts.
 *
 * @example
 *   cn('px-2 py-1', 'bg-red-500', { 'text-white': isActive })
 *   // => 'px-2 py-1 bg-red-500 text-white' (if isActive is true)
 *
 * @param inputs - Class values (strings, arrays, objects)
 * @returns Merged class string optimized for Tailwind CSS
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Legacy alias for `cn` (for compatibility)
 */
export const classNames = cn;

/**
 * Creates a class name generator that applies a base class and conditionally adds variants.
 * Useful for component styling with variants.
 *
 * @example
 *   const button = classNameGenerator('btn', {
 *     variant: {
 *       primary: 'btn-primary',
 *       secondary: 'btn-secondary',
 *     },
 *     size: {
 *       sm: 'btn-sm',
 *       lg: 'btn-lg',
 *     },
 *   });
 *
 *   button({ variant: 'primary', size: 'sm' }) // => 'btn btn-primary btn-sm'
 */
export function classNameGenerator<T extends Record<string, Record<string, string>>>(
  base: string,
  variantMap: T
) {
  return (variants: { [K in keyof T]?: keyof T[K] } = {}): string => {
    const classes = [base];
    Object.entries(variants).forEach(([key, value]) => {
      if (value && variantMap[key]?.[value]) {
        classes.push(variantMap[key][value]);
      }
    });
    return cn(...classes);
  };
}
