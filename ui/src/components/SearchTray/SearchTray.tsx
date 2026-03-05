import { useState, useEffect, useRef, useCallback } from "react";
import { motion, useSpring, useTransform } from "framer-motion";
import { useGesture } from "@use-gesture/react";
import { useStrandsStore, useUIStore } from "../../stores";
import StrandCard from "../StrandCard/StrandCard";
import { Search } from "lucide-react";

const TRAY_HEIGHT = 400; // px
const PEEK_HEIGHT = 60; // px
const DRAG_THRESHOLD = 50;

export default function SearchTray() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const trayRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { strands, searchResults, fetchStrands, isLoading } = useStrandsStore();
  const { openAddModal } = useUIStore();

  // Debounce query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  // Fetch strands when debounced query changes
  useEffect(() => {
    if (debouncedQuery.trim() || isOpen) {
      fetchStrands(debouncedQuery, []);
    }
  }, [debouncedQuery, isOpen, fetchStrands]);

  // Spring for tray height
  const springHeight = useSpring(isOpen ? TRAY_HEIGHT : PEEK_HEIGHT, {
    stiffness: 300,
    damping: 30,
  });

  // Drag gesture
  const bindGestures = useGesture(
    {
      onDrag: ({
        movement: [, my],
        last,
        velocity: [, vy],
        direction: [, dy],
      }) => {
        const newHeight = Math.max(
          PEEK_HEIGHT,
          Math.min(TRAY_HEIGHT, (isOpen ? TRAY_HEIGHT : PEEK_HEIGHT) - my),
        );
        springHeight.set(newHeight);

        if (last) {
          const velocityThreshold = 0.5;
          const heightThreshold = (TRAY_HEIGHT + PEEK_HEIGHT) / 2;

          if (Math.abs(vy) > velocityThreshold) {
            // Fling
            if (dy > 0) {
              setIsOpen(false); // swipe down
            } else {
              setIsOpen(true); // swipe up
            }
          } else {
            // Snap based on position
            setIsOpen(newHeight > heightThreshold);
          }
        }
      },
      onClick: () => {
        if (!isOpen) {
          setIsOpen(true);
          setTimeout(() => inputRef.current?.focus(), 100);
        }
      },
    },
    {
      drag: {
        axis: "y",
        from: () => [0, 0],
        bounds: { top: -TRAY_HEIGHT + PEEK_HEIGHT, bottom: 0 },
        rubberband: true,
      },
    },
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchStrands(query, []);
  };

  const handleAddClick = () => {
    openAddModal();
  };

  const displayedStrands = searchResults
    .map((id) => strands.get(id))
    .filter((s): s is NonNullable<typeof s> => s !== undefined)
    .slice(0, 10);

  return (
    <>
      {/* Floating add button */}
      <motion.button
        className="fixed bottom-6 right-6 z-30 p-4 bg-primary text-primary-foreground rounded-full shadow-lg hover:shadow-xl"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleAddClick}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 4v16m8-8H4"
          />
        </svg>
      </motion.button>

      {/* Search tray */}
      <motion.div
        ref={trayRef}
        className="fixed left-0 right-0 bottom-0 z-40 bg-surface border-t border-border rounded-t-2xl shadow-2xl overflow-hidden"
        style={{ height: springHeight }}
        {...bindGestures()}
      >
        {/* Handle */}
        <div className="flex items-center justify-center pt-3 pb-2 touch-none">
          <div className="w-12 h-1.5 bg-border rounded-full" />
        </div>

        {/* Search input */}
        <div className="px-6 pb-4">
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              ref={inputRef}
              type="text"
              placeholder="Search strands by content or tags..."
              className="input pl-12 pr-4 w-full"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setIsOpen(true)}
            />
            <div className="absolute left-4 top-3.5 text-text-tertiary">
              <Search size={20} />
            </div>
            {query && (
              <button
                type="button"
                className="absolute right-4 top-3.5 text-text-tertiary hover:text-text-primary"
                onClick={() => setQuery("")}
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
            )}
          </form>
        </div>

        {/* Results */}
        <div
          className="overflow-y-auto px-6 pb-6"
          style={{ maxHeight: TRAY_HEIGHT - 150 }}
        >
          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : displayedStrands.length > 0 ? (
            <div className="space-y-4">
              <h4 className="font-medium text-text-secondary">
                {displayedStrands.length} result
                {displayedStrands.length !== 1 ? "s" : ""}
              </h4>
              {displayedStrands.map((strand) => (
                <StrandCard key={strand.id} strand={strand} />
              ))}
            </div>
          ) : debouncedQuery ? (
            <div className="text-center py-8 text-text-tertiary">
              <p>No strands found for "{debouncedQuery}".</p>
              <p className="text-sm mt-2">
                Try different keywords or add a new strand.
              </p>
            </div>
          ) : (
            <div className="text-center py-8 text-text-tertiary">
              <p>Search across all your strands.</p>
              <p className="text-sm mt-2">
                Type keywords, tags, or content snippets.
              </p>
            </div>
          )}
        </div>

        {/* Close button */}
        {isOpen && (
          <div className="absolute top-4 right-6">
            <button
              className="p-2 rounded-lg hover:bg-surface-hover"
              onClick={() => setIsOpen(false)}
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
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>
          </div>
        )}
      </motion.div>
    </>
  );
}
