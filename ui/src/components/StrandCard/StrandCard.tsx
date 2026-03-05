import { motion } from "framer-motion";
import { Strand } from "../../types";
import { useUIStore } from "../../stores";
import { MessageSquare, Link, Image, File, Calendar, User } from "lucide-react";

interface StrandCardProps {
  strand: Strand;
  onClick?: () => void;
}

const contentTypeIcons = {
  text: MessageSquare,
  link: Link,
  image: Image,
  file: File,
};

const sourceLabels: Record<Strand["source"], string> = {
  manual: "Manual",
  whatsapp: "WhatsApp",
  telegram: "Telegram",
  slack: "Slack",
  import: "Import",
  api: "API",
};

export default function StrandCard({ strand, onClick }: StrandCardProps) {
  const { openBottomSheet, selectTag } = useUIStore();
  const ContentIcon = contentTypeIcons[strand.content_type];

  const handleCardClick = () => {
    if (onClick) {
      onClick();
    } else {
      // Default behavior: open bottom sheet with strand details
      // For now, we could open bottom sheet with tag selection
      // In a real app, you'd have a strand detail view
      openBottomSheet();
    }
  };

  const handleTagClick = (e: React.MouseEvent, tag: string) => {
    e.stopPropagation();
    selectTag(tag);
    openBottomSheet(tag);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays}d ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <motion.div
      data-testid="strand-card"
      className="group bg-surface border border-border rounded-xl p-4 hover:border-primary/30 hover:shadow-lg transition-all cursor-pointer"
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      onClick={handleCardClick}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          {/* Header with type and source */}
          <div className="flex items-center gap-2 mb-2">
            <div className="flex items-center gap-1.5 text-xs text-text-tertiary">
              <ContentIcon size={14} />
              <span className="capitalize">{strand.content_type}</span>
              <span className="mx-1">•</span>
              <User size={14} />
              <span>{sourceLabels[strand.source]}</span>
            </div>
            <div className="flex items-center gap-1 text-xs text-text-tertiary ml-auto">
              <Calendar size={14} />
              <time dateTime={strand.created_at}>
                {formatDate(strand.created_at)}
              </time>
            </div>
          </div>

          {/* Content preview */}
          <h4 className="font-medium text-text-primary line-clamp-2 mb-2">
            {strand.summary || strand.raw_content.substring(0, 120)}
          </h4>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {strand.tags.slice(0, 4).map((tag) => (
              <button
                key={tag}
                className="tag hover:bg-primary/20 hover:text-primary transition-colors"
                onClick={(e) => handleTagClick(e, tag)}
              >
                #{tag}
              </button>
            ))}
            {strand.tags.length > 4 && (
              <span className="tag text-text-tertiary">
                +{strand.tags.length - 4}
              </span>
            )}
          </div>

          {/* Metadata snippets */}
          {strand.metadata && (
            <div className="mt-3 text-xs text-text-tertiary space-y-1">
              {strand.metadata.url && (
                <div className="flex items-center gap-1 truncate">
                  <Link size={12} />
                  <a
                    href={strand.metadata.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-primary truncate"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {strand.metadata.url}
                  </a>
                </div>
              )}
              {strand.metadata.sender && (
                <div className="flex items-center gap-1">
                  <User size={12} />
                  <span>From {strand.metadata.sender}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Action menu */}
        <button
          className="ml-2 p-1.5 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-surface-hover opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={(e) => {
            e.stopPropagation();
            // Open context menu or actions
          }}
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
              d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z"
            />
          </svg>
        </button>
      </div>
    </motion.div>
  );
}
