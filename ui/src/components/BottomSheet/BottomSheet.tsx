import { useEffect, useRef, useState } from "react";
import { motion, useSpring } from "framer-motion";
import { useGesture } from "@use-gesture/react";
import { useUIStore, useTagsStore } from "../../stores";

const DETENT_HEIGHTS = {
  peek: 120, // px
  half: 0.5, // fraction of screen height
  full: 0.9, // fraction of screen height
};

const SNAP_THRESHOLD = 0.1; // fraction of screen height

export default function BottomSheet() {
  const {
    bottomSheetOpen,
    bottomSheetDetent,
    selectedTag,
    closeBottomSheet,
    setBottomSheetDetent,
  } = useUIStore();
  const { tags, fetchTags } = useTagsStore();
  const sheetRef = useRef<HTMLDivElement>(null);
  const [screenHeight, setScreenHeight] = useState(window.innerHeight);
  const [isDragging, setIsDragging] = useState(false);

  // Convert detent to pixel height
  const detentToPixels = (detent: keyof typeof DETENT_HEIGHTS) => {
    const value = DETENT_HEIGHTS[detent];
    return typeof value === "number" && value < 1
      ? value * screenHeight
      : value;
  };

  // Current target height based on detent
  const targetHeight = detentToPixels(bottomSheetDetent);

  // Spring for smooth animation of height
  const springHeight = useSpring(targetHeight, {
    stiffness: 300,
    damping: 30,
    mass: 0.5,
  });

  // Spring for vertical position (y)
  const springY = useSpring(screenHeight - targetHeight, {
    stiffness: 300,
    damping: 30,
    mass: 0.5,
  });

  // Update springs when target changes (unless dragging)
  useEffect(() => {
    if (!isDragging) {
      springHeight.set(targetHeight);
      springY.set(screenHeight - targetHeight);
    }
  }, [targetHeight, screenHeight, isDragging, springHeight, springY]);

  // Update screen height on resize
  useEffect(() => {
    const handleResize = () => setScreenHeight(window.innerHeight);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Fetch tags when sheet opens with a selected tag
  useEffect(() => {
    if (bottomSheetOpen && selectedTag) {
      fetchTags();
    }
  }, [bottomSheetOpen, selectedTag, fetchTags]);

  // Drag gesture
  const bindGestures = useGesture(
    {
      onDrag: ({
        movement: [, my],
        last,
        velocity: [, vy],
        direction: [, dy],
      }) => {
        setIsDragging(true);
        const newHeight = Math.max(0, targetHeight - my);
        springHeight.set(newHeight);
        springY.set(screenHeight - newHeight);

        if (last) {
          setIsDragging(false);
          // Determine snap detent
          const snapTo = (detent: keyof typeof DETENT_HEIGHTS) => {
            setBottomSheetDetent(detent);
          };

          const currentFraction = newHeight / screenHeight;
          const peekFraction = DETENT_HEIGHTS.peek / screenHeight;
          const halfFraction = DETENT_HEIGHTS.half;
          const fullFraction = DETENT_HEIGHTS.full;

          // Velocity-based fling
          if (Math.abs(vy) > 0.5) {
            if (dy > 0) {
              // Swiping down
              if (currentFraction > halfFraction) snapTo("full");
              else if (currentFraction > peekFraction) snapTo("half");
              else snapTo("peek");
            } else {
              // Swiping up
              if (currentFraction < halfFraction) snapTo("half");
              else snapTo("full");
            }
          } else {
            // Snap to nearest detent
            const distances = {
              peek: Math.abs(currentFraction - peekFraction),
              half: Math.abs(currentFraction - halfFraction),
              full: Math.abs(currentFraction - fullFraction),
            };
            const closest = Object.entries(distances).reduce((a, b) =>
              a[1] < b[1] ? a : b,
            )[0] as keyof typeof DETENT_HEIGHTS;
            snapTo(closest);
          }
        }
      },
      onDragStart: () => setIsDragging(true),
      onDragEnd: () => setIsDragging(false),
    },
    {
      drag: {
        axis: "y",
        from: () => [0, targetHeight - springHeight.get()],
        bounds: { top: 0, bottom: screenHeight - DETENT_HEIGHTS.peek },
        rubberband: true,
      },
    },
  );

  if (!bottomSheetOpen) return null;

  const selectedTagStat = tags.find((t) => t.tag === selectedTag);

  return (
    <>
      {/* Backdrop */}
      <motion.div
        className="fixed inset-0 bg-black/40 z-40"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={closeBottomSheet}
      />

      {/* Sheet */}
      <motion.div
        ref={sheetRef}
        className="fixed left-0 right-0 bottom-0 z-50 bg-surface border-t border-border rounded-t-2xl shadow-2xl overflow-hidden"
        style={{
          height: springHeight,
          y: springY,
        }}
        {...bindGestures()}
      >
        {/* Handle */}
        <div className="flex items-center justify-center pt-3 pb-2 touch-none">
          <div className="w-12 h-1.5 bg-border rounded-full" />
        </div>

        {/* Content */}
        <div className="overflow-y-auto h-full px-6 pb-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-semibold">
                {selectedTag ? `#${selectedTag}` : "Tag Details"}
              </h3>
              {selectedTagStat && (
                <p className="text-sm text-text-secondary mt-1">
                  Used in {selectedTagStat.count} strands
                </p>
              )}
            </div>
            <button
              onClick={closeBottomSheet}
              className="p-2 rounded-lg hover:bg-surface-hover"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Detent controls */}
          <div className="flex gap-2 mb-6">
            {(["peek", "half", "full"] as const).map((detent) => (
              <button
                key={detent}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                  bottomSheetDetent === detent
                    ? "bg-primary text-primary-foreground"
                    : "bg-surface-hover text-text-secondary"
                }`}
                onClick={() => setBottomSheetDetent(detent)}
              >
                {detent.charAt(0).toUpperCase() + detent.slice(1)}
              </button>
            ))}
          </div>

          {/* Strand list */}
          <div className="space-y-4">
            <h4 className="font-medium text-text-secondary">Recent strands</h4>
            {/* In a real app, you would map over strands filtered by tag */}
            {/* For now, we'll show a placeholder */}
            <div className="text-center py-8 text-text-tertiary">
              <p>Select a tag to see related strands.</p>
              <p className="text-sm mt-2">
                Strands tagged with "{selectedTag}" will appear here.
              </p>
            </div>
            {/* Example StrandCard (static) */}
            {/* <StrandCard strand={exampleStrand} /> */}
          </div>
        </div>
      </motion.div>
    </>
  );
}
