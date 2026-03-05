import { useEffect, useRef, useState, useCallback } from "react";
import { motion, useSpring } from "framer-motion";
import { useGesture } from "@use-gesture/react";
import { useTagsStore, useUIStore } from "../../stores";
import { layoutTags, TagNode } from "./layout";

const CANVAS_WIDTH = 2000;
const CANVAS_HEIGHT = 2000;
const MIN_ZOOM = 0.5;
const MAX_ZOOM = 3;

export default function TagWebCanvas() {
  const { tags, fetchTags } = useTagsStore();
  const { openBottomSheet, selectTag } = useUIStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const [nodes, setNodes] = useState<TagNode[]>([]);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  // Transform state
  const [transform, setTransform] = useState({
    x: 0,
    y: 0,
    scale: 1,
  });

  // Smooth spring for transform
  const springX = useSpring(transform.x, { stiffness: 300, damping: 30 });
  const springY = useSpring(transform.y, { stiffness: 300, damping: 30 });
  const springScale = useSpring(transform.scale, {
    stiffness: 300,
    damping: 30,
  });

  // Update springs when transform changes
  useEffect(() => {
    springX.set(transform.x);
    springY.set(transform.y);
    springScale.set(transform.scale);
  }, [
    transform.x,
    transform.y,
    transform.scale,
    springX,
    springY,
    springScale,
  ]);

  // Compute layout when tags or dimensions change
  useEffect(() => {
    if (dimensions.width === 0 || dimensions.height === 0) return;
    const layout = layoutTags(tags, {
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      padding: 30,
      minRadius: 24,
      maxRadius: 80,
    });
    setNodes(layout);
  }, [tags, dimensions]);

  // Measure container on mount/resize
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const { width, height } = containerRef.current.getBoundingClientRect();
        setDimensions({ width, height });
        // Center the canvas
        setTransform({
          x: (width - CANVAS_WIDTH) / 2,
          y: (height - CANVAS_HEIGHT) / 2,
          scale: 1,
        });
      }
    };
    updateDimensions();
    window.addEventListener("resize", updateDimensions);
    return () => window.removeEventListener("resize", updateDimensions);
  }, []);

  // Fetch tags on mount
  useEffect(() => {
    fetchTags();
  }, [fetchTags]);

  // Pan & zoom gestures
  const bindGestures = useGesture(
    {
      onDrag: ({ offset: [dx, dy] }) => {
        setTransform((t) => ({ ...t, x: dx, y: dy }));
      },
      onPinch: ({ offset: [scale] }) => {
        const clamped = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, scale));
        setTransform((t) => ({ ...t, scale: clamped }));
      },
      onWheel: ({ delta: [, dy], event }) => {
        event.preventDefault();
        const factor = 1.1;
        const newScale =
          dy > 0 ? transform.scale / factor : transform.scale * factor;
        const clamped = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, newScale));
        setTransform((t) => ({ ...t, scale: clamped }));
      },
    },
    {
      drag: {
        from: () => [transform.x, transform.y],
      },
      pinch: {
        scaleBounds: { min: MIN_ZOOM, max: MAX_ZOOM },
      },
      wheel: {
        eventOptions: { passive: false },
      },
    },
  );

  const handleTagClick = useCallback(
    (tag: string) => {
      selectTag(tag);
      openBottomSheet(tag);
    },
    [selectTag, openBottomSheet],
  );

  // Transform for canvas
  const canvasStyle = {
    x: springX,
    y: springY,
    scale: springScale,
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full overflow-hidden bg-surface"
      {...bindGestures()}
    >
      <motion.div
        className="absolute top-0 left-0"
        style={canvasStyle}
        drag
        dragConstraints={containerRef}
        dragElastic={0}
      >
        {/* Canvas background grid */}
        <div
          className="absolute inset-0 bg-grid-pattern"
          style={{
            width: CANVAS_WIDTH,
            height: CANVAS_HEIGHT,
          }}
        />

        {/* Tag nodes */}
        {nodes.map((node) => (
          <motion.div
            key={node.tag}
            className="absolute flex items-center justify-center rounded-full cursor-pointer select-none touch-none"
            style={{
              left: node.x - node.radius,
              top: node.y - node.radius,
              width: node.radius * 2,
              height: node.radius * 2,
              backgroundColor: "var(--tag-bg)",
              color: "var(--tag-text)",
              fontSize: node.fontSize,
              fontWeight: 500,
              boxShadow: "var(--shadow-md)",
            }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleTagClick(node.tag)}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
          >
            <span className="px-2 truncate">{node.tag}</span>
            <div className="absolute -bottom-1 text-xs opacity-70">
              {node.count}
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Controls */}
      <div className="absolute bottom-4 right-4 flex gap-2">
        <button
          className="p-2 rounded-lg bg-surface border border-border shadow-sm"
          onClick={() => setTransform({ x: 0, y: 0, scale: 1 })}
        >
          Reset View
        </button>
        <button
          className="p-2 rounded-lg bg-surface border border-border shadow-sm"
          onClick={() =>
            setTransform((t) => ({
              ...t,
              scale: Math.min(MAX_ZOOM, t.scale * 1.2),
            }))
          }
        >
          Zoom In
        </button>
        <button
          className="p-2 rounded-lg bg-surface border border-border shadow-sm"
          onClick={() =>
            setTransform((t) => ({
              ...t,
              scale: Math.max(MIN_ZOOM, t.scale / 1.2),
            }))
          }
        >
          Zoom Out
        </button>
      </div>

      {/* Instructions */}
      <div className="absolute top-4 left-4 text-sm text-text-tertiary">
        <p>Drag to pan • Pinch or scroll to zoom • Tap a tag to explore</p>
      </div>
    </div>
  );
}
