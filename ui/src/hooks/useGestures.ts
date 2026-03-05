import { useRef, useCallback } from "react";
import { useGesture } from "@use-gesture/react";
import { useSpring, SpringOptions } from "framer-motion";

export interface GestureConfig {
  /**
   * Whether pan gestures are enabled.
   */
  pan?: boolean;
  /**
   * Whether pinch/zoom gestures are enabled.
   */
  pinch?: boolean;
  /**
   * Whether wheel zoom is enabled.
   */
  wheel?: boolean;
  /**
   * Whether drag gestures are enabled.
   */
  drag?: boolean;
  /**
   * Whether tap detection is enabled.
   */
  tap?: boolean;
  /**
   * Spring configuration for smooth transitions.
   */
  spring?: SpringOptions;
  /**
   * Bounds for pan/zoom.
   */
  bounds?: {
    left?: number;
    right?: number;
    top?: number;
    bottom?: number;
    minScale?: number;
    maxScale?: number;
  };
  /**
   * Initial transform values.
   */
  initial?: {
    x: number;
    y: number;
    scale: number;
  };
}

export interface GestureState {
  x: number;
  y: number;
  scale: number;
  dragging: boolean;
  pinching: boolean;
}

export interface GestureBindings {
  onMouseDown?: (e: React.MouseEvent) => void;
  onTouchStart?: (e: React.TouchEvent) => void;
  onWheel?: (e: React.WheelEvent) => void;
}

/**
 * A unified gesture handling hook that provides pan, pinch, zoom, and tap gestures.
 * Returns gesture bindings and current transform state.
 */
export function useGestures(config: GestureConfig = {}) {
  const {
    pan = true,
    pinch = true,
    wheel = true,
    drag = false,
    tap = false,
    spring = { stiffness: 300, damping: 30 },
    bounds = {},
    initial = { x: 0, y: 0, scale: 1 },
  } = config;

  const stateRef = useRef<GestureState>({
    x: initial.x,
    y: initial.y,
    scale: initial.scale,
    dragging: false,
    pinching: false,
  });

  const springX = useSpring(initial.x, spring);
  const springY = useSpring(initial.y, spring);
  const springScale = useSpring(initial.scale, spring);

  const updateState = useCallback((updates: Partial<GestureState>) => {
    stateRef.current = { ...stateRef.current, ...updates };
  }, []);

  const bind = useGesture(
    {
      onDrag: ({ offset: [dx, dy], dragging }) => {
        if (!pan && !drag) return;
        const {
          left = -Infinity,
          right = Infinity,
          top = -Infinity,
          bottom = Infinity,
        } = bounds;
        const x = Math.max(left, Math.min(right, initial.x + dx));
        const y = Math.max(top, Math.min(bottom, initial.y + dy));
        springX.set(x);
        springY.set(y);
        updateState({ x, y, dragging: !!dragging });
      },
      onPinch: ({ offset: [scale], pinching }) => {
        if (!pinch) return;
        const { minScale = 0.1, maxScale = 5 } = bounds;
        const clamped = Math.max(minScale, Math.min(maxScale, scale));
        springScale.set(clamped);
        updateState({ scale: clamped, pinching: !!pinching });
      },
      onWheel: ({ delta: [, dy], event }) => {
        if (!wheel) return;
        event.preventDefault();
        const factor = 1.1;
        const newScale =
          dy > 0
            ? stateRef.current.scale / factor
            : stateRef.current.scale * factor;
        const { minScale = 0.1, maxScale = 5 } = bounds;
        const clamped = Math.max(minScale, Math.min(maxScale, newScale));
        springScale.set(clamped);
        updateState({ scale: clamped });
      },
      onClick: ({ event }) => {
        if (!tap) return;
        // Tap detection with tolerance for drag
        if (stateRef.current.dragging || stateRef.current.pinching) return;
        // Emit tap event? Could call a callback.
      },
    },
    {
      drag: {
        enabled: pan || drag,
        from: () => [
          stateRef.current.x - initial.x,
          stateRef.current.y - initial.y,
        ],
        bounds,
        rubberband: true,
      },
      pinch: {
        enabled: pinch,
        scaleBounds: { min: bounds.minScale ?? 0.1, max: bounds.maxScale ?? 5 },
      },
      wheel: {
        enabled: wheel,
        eventOptions: { passive: false },
      },
    },
  );

  return {
    bind,
    state: stateRef.current,
    springs: { x: springX, y: springY, scale: springScale },
    setTransform: useCallback(
      (x: number, y: number, scale: number) => {
        springX.set(x);
        springY.set(y);
        springScale.set(scale);
        updateState({ x, y, scale });
      },
      [springX, springY, springScale, updateState],
    ),
    reset: useCallback(() => {
      springX.set(initial.x);
      springY.set(initial.y);
      springScale.set(initial.scale);
      updateState({
        x: initial.x,
        y: initial.y,
        scale: initial.scale,
        dragging: false,
        pinching: false,
      });
    }, [
      initial.x,
      initial.y,
      initial.scale,
      springX,
      springY,
      springScale,
      updateState,
    ]),
  };
}

/**
 * Simplified hook for pan-only gestures.
 */
export function usePanGesture(bounds?: GestureConfig["bounds"]) {
  return useGestures({
    pan: true,
    pinch: false,
    wheel: false,
    drag: false,
    bounds,
  });
}

/**
 * Simplified hook for zoom-only gestures (pinch + wheel).
 */
export function useZoomGesture(bounds?: GestureConfig["bounds"]) {
  return useGestures({
    pan: false,
    pinch: true,
    wheel: true,
    drag: false,
    bounds,
  });
}

/**
 * Hook for drag‑and‑drop gestures (with spring).
 */
export function useDragGesture(bounds?: GestureConfig["bounds"]) {
  return useGestures({
    pan: false,
    pinch: false,
    wheel: false,
    drag: true,
    bounds,
  });
}
