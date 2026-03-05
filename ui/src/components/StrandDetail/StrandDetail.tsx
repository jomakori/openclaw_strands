import React from "react";
import { motion } from "framer-motion";
import {
  X,
  Calendar,
  Tag,
  ExternalLink,
  ChevronLeft,
  BookOpen,
} from "lucide-react";
import { cn } from "@utils/classnames";
import { Strand } from "../../types";

interface StrandDetailProps {
  strand: Strand;
  onClose?: () => void;
  onBack?: () => void;
  className?: string;
  /**
   * Whether to show a close button
   * @default true
   */
  showClose?: boolean;
  /**
   * Whether to show a back button (alternative to close)
   * @default false
   */
  showBack?: boolean;
  /**
   * Animation variant
   * @default 'slide'
   */
  animation?: "none" | "fade" | "slide" | "scale";
}

/**
 * Strand detail view component displaying full strand content, metadata, and tags.
 */
export const StrandDetail: React.FC<StrandDetailProps> = ({
  strand,
  onClose,
  onBack,
  className,
  showClose = true,
  showBack = false,
  animation = "slide",
}) => {
  const handleClose = () => {
    if (onClose) onClose();
  };

  const handleBack = () => {
    if (onBack) onBack();
  };

  const animationVariants = {
    none: {},
    fade: {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
    },
    slide: {
      initial: { x: "100%" },
      animate: { x: 0 },
      exit: { x: "100%" },
    },
    scale: {
      initial: { scale: 0.9, opacity: 0 },
      animate: { scale: 1, opacity: 1 },
      exit: { scale: 0.9, opacity: 0 },
    },
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  };

  const MotionComponent = animation === "none" ? "div" : motion.div;

  // Derive title from metadata or use first line of raw_content
  const title =
    strand.metadata?.title || strand.raw_content.split("\n")[0].slice(0, 80);
  const externalUrl = strand.metadata?.url;

  return (
    <MotionComponent
      className={cn(
        "fixed inset-0 z-50 bg-surface overflow-y-auto",
        "md:absolute md:inset-auto md:top-0 md:right-0 md:w-2/3 md:h-full md:border-l border-border",
        className,
      )}
      initial="initial"
      animate="animate"
      exit="exit"
      variants={animationVariants[animation]}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      {/* Header */}
      <div className="sticky top-0 z-10 bg-surface/90 backdrop-blur-sm border-b border-border p-4 md:p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {showBack && (
              <button
                onClick={handleBack}
                className="p-2 rounded-full hover:bg-surfaceLight transition-colors"
                aria-label="Back"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            <div>
              <h1 className="text-2xl font-bold text-textPrimary line-clamp-1">
                {title}
              </h1>
              <div className="flex items-center gap-3 mt-1 text-sm text-textTertiary">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {formatDate(strand.created_at)}
                </span>
                <span className="flex items-center gap-1">
                  <BookOpen className="w-3 h-3" />
                  {strand.source}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {showClose && (
              <button
                onClick={handleClose}
                className="p-2 rounded-full hover:bg-surfaceLight transition-colors"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 md:p-6 space-y-6">
        {/* Summary */}
        {strand.summary && (
          <section>
            <h2 className="text-lg font-semibold text-textPrimary mb-2">
              Summary
            </h2>
            <p className="text-textSecondary leading-relaxed">
              {strand.summary}
            </p>
          </section>
        )}

        {/* Full Content */}
        <section>
          <h2 className="text-lg font-semibold text-textPrimary mb-2">
            Content
          </h2>
          <div className="prose prose-invert max-w-none">
            <pre className="whitespace-pre-wrap font-sans text-textSecondary leading-relaxed">
              {strand.raw_content}
            </pre>
          </div>
        </section>

        {/* Tags */}
        {strand.tags && strand.tags.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-3">
              <Tag className="w-4 h-4 text-textTertiary" />
              <h2 className="text-lg font-semibold text-textPrimary">Tags</h2>
              <span className="text-sm text-textTertiary">
                ({strand.tags.length})
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {strand.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-3 py-1 rounded-full bg-surfaceLight text-textSecondary text-sm border border-border"
                >
                  {tag}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Metadata */}
        <section className="pt-6 border-t border-border">
          <h2 className="text-lg font-semibold text-textPrimary mb-4">
            Details
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-textTertiary" />
                <div>
                  <div className="text-sm text-textTertiary">Created</div>
                  <div className="text-textSecondary">
                    {formatDate(strand.created_at)}
                  </div>
                </div>
              </div>
              {strand.enriched_at && (
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-textTertiary" />
                  <div>
                    <div className="text-sm text-textTertiary">Enriched</div>
                    <div className="text-textSecondary">
                      {formatDate(strand.enriched_at)}
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-textTertiary" />
                <div>
                  <div className="text-sm text-textTertiary">Source</div>
                  <div className="text-textSecondary">{strand.source}</div>
                </div>
              </div>
              {externalUrl && (
                <a
                  href={externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-primary hover:text-primaryLight transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  <div>
                    <div className="text-sm">External Link</div>
                    <div className="truncate max-w-[200px]">{externalUrl}</div>
                  </div>
                </a>
              )}
            </div>
          </div>
        </section>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-6 border-t border-border">
          <button
            onClick={handleClose}
            className="px-4 py-2 rounded-lg border border-border hover:bg-surfaceLight transition-colors"
          >
            Close
          </button>
          {externalUrl && (
            <a
              href={externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-lg bg-primary text-white hover:bg-primaryDark transition-colors inline-flex items-center gap-2"
            >
              <ExternalLink className="w-4 h-4" />
              Open Original
            </a>
          )}
        </div>
      </div>
    </MotionComponent>
  );
};

/**
 * A compact strand detail card for use in lists
 */
export const StrandDetailCard: React.FC<{
  strand: Strand;
  className?: string;
  onClick?: () => void;
}> = ({ strand, className, onClick }) => {
  const title =
    strand.metadata?.title || strand.raw_content.split("\n")[0].slice(0, 80);
  return (
    <div
      className={cn(
        "bg-surface border border-border rounded-xl p-4 hover:border-borderLight transition-colors cursor-pointer",
        className,
      )}
      onClick={onClick}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="font-semibold text-textPrimary line-clamp-1">
            {title}
          </h3>
          {strand.summary && (
            <p className="text-sm text-textSecondary mt-1 line-clamp-2">
              {strand.summary}
            </p>
          )}
        </div>
        <div className="text-xs text-textTertiary ml-2">
          {new Date(strand.created_at).toLocaleDateString()}
        </div>
      </div>
      {strand.tags && strand.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-3">
          {strand.tags.slice(0, 3).map((tag, index) => (
            <span
              key={index}
              className="px-2 py-1 text-xs rounded-full bg-surfaceLight text-textSecondary"
            >
              {tag}
            </span>
          ))}
          {strand.tags.length > 3 && (
            <span className="px-2 py-1 text-xs rounded-full bg-surfaceLight text-textTertiary">
              +{strand.tags.length - 3}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
