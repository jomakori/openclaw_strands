/**
 * Creates a debounced function that delays invoking `func` until after `wait` milliseconds
 * have elapsed since the last time the debounced function was invoked.
 *
 * @param func The function to debounce
 * @param wait The number of milliseconds to delay
 * @param immediate Whether to invoke the function on the leading edge
 * @returns A debounced version of the function with a `cancel` method
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
  immediate = false,
): {
  (...args: Parameters<T>): void;
  cancel: () => void;
} {
  let timeout: ReturnType<typeof setTimeout> | null = null;
  let lastArgs: Parameters<T> | null = null;
  let lastThis: any;

  const debounced = function (this: any, ...args: Parameters<T>) {
    const context = this;
    lastArgs = args;
    lastThis = context;

    const later = () => {
      timeout = null;
      if (!immediate && lastArgs) {
        func.apply(lastThis, lastArgs);
      }
    };

    const callNow = immediate && !timeout;
    if (timeout) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(later, wait);

    if (callNow) {
      func.apply(context, args);
    }
  };

  debounced.cancel = () => {
    if (timeout) {
      clearTimeout(timeout);
      timeout = null;
    }
  };

  return debounced as any;
}

/**
 * A simpler debounce that returns a promise-resolving debounced function.
 * Useful for async operations like search input.
 */
export function debouncePromise<T extends (...args: any[]) => Promise<any>>(
  func: T,
  wait: number,
): (...args: Parameters<T>) => Promise<ReturnType<T>> {
  let timeout: ReturnType<typeof setTimeout> | null = null;
  let resolveQueue: Array<(value: ReturnType<T>) => void> = [];

  return function (this: any, ...args: Parameters<T>): Promise<ReturnType<T>> {
    return new Promise((resolve) => {
      if (timeout) {
        clearTimeout(timeout);
      }

      // Add this resolve to the queue
      resolveQueue.push(resolve);

      timeout = setTimeout(async () => {
        const result = await func.apply(this, args);
        // Resolve all pending promises with the same result
        resolveQueue.forEach((r) => r(result));
        resolveQueue = [];
      }, wait);
    });
  };
}
