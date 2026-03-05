import { useState } from "react";
import { motion } from "framer-motion";
import { useStrandsStore, useUIStore, useTagsStore } from "../../stores";
import { Tag } from "lucide-react";

export default function AddStrandModal() {
  const [content, setContent] = useState("");
  const [contentType, setContentType] = useState<
    "text" | "link" | "image" | "file"
  >("text");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [source, setSource] = useState<
    "manual" | "whatsapp" | "telegram" | "slack" | "import" | "api"
  >("manual");
  const [metadata, setMetadata] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { createStrand } = useStrandsStore();
  const { closeAddModal } = useUIStore();
  const { tags: existingTags } = useTagsStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      setError("Content is required");
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      await createStrand({
        raw_content: content,
        content_type: contentType,
        source,
        metadata: {
          ...metadata,
          tags,
        },
      });
      setContent("");
      setTags([]);
      closeAddModal();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create strand");
      console.error("Failed to create strand:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddTag = () => {
    const trimmed = tagInput.trim().toLowerCase();
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      setTagInput("");
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && tagInput.trim()) {
      e.preventDefault();
      handleAddTag();
    }
  };

  const suggestedTags = existingTags
    .map((t) => t.tag)
    .filter(
      (tag) => !tags.includes(tag) && tag.includes(tagInput.toLowerCase()),
    )
    .slice(0, 5);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={closeAddModal}
    >
      <motion.div
        className="bg-surface border border-border rounded-xl w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto shadow-2xl"
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          <h2 className="text-xl font-semibold mb-4">Add New Strand</h2>
          <form onSubmit={handleSubmit}>
            {/* Content */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Content
              </label>
              <textarea
                className="input min-h-[120px]"
                placeholder="Enter text, URL, or description..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                autoFocus
                disabled={isSubmitting}
              />
            </div>

            {/* Content type */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Type
              </label>
              <div className="flex flex-wrap gap-2">
                {(["text", "link", "image", "file"] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                      contentType === type
                        ? "bg-primary text-primary-foreground"
                        : "bg-surface-hover text-text-secondary hover:bg-surface-hover/80"
                    }`}
                    onClick={() => setContentType(type)}
                    disabled={isSubmitting}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Tags */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Tags
              </label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  className="input flex-1"
                  placeholder="Add a tag..."
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={isSubmitting}
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleAddTag}
                  disabled={isSubmitting}
                >
                  Add
                </button>
              </div>
              {/* Suggested tags */}
              {tagInput && suggestedTags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-2">
                  {suggestedTags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-surface-hover rounded-lg hover:bg-surface-hover/80"
                      onClick={() => {
                        setTags([...tags, tag]);
                        setTagInput("");
                      }}
                    >
                      <Tag size={12} />
                      {tag}
                    </button>
                  ))}
                </div>
              )}
              {/* Selected tags */}
              <div className="flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
                  >
                    {tag}
                    <button
                      type="button"
                      className="ml-1 hover:text-primary-dark"
                      onClick={() => handleRemoveTag(tag)}
                      disabled={isSubmitting}
                    >
                      &times;
                    </button>
                  </span>
                ))}
                {tags.length === 0 && (
                  <p className="text-sm text-text-tertiary">
                    No tags added yet.
                  </p>
                )}
              </div>
            </div>

            {/* Source */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Source
              </label>
              <select
                className="input"
                value={source}
                onChange={(e) => setSource(e.target.value as any)}
                disabled={isSubmitting}
              >
                <option value="manual">Manual</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="telegram">Telegram</option>
                <option value="slack">Slack</option>
                <option value="import">Import</option>
                <option value="api">API</option>
              </select>
            </div>

            {/* Metadata (optional) */}
            <div className="mb-6">
              <details className="group">
                <summary className="cursor-pointer text-sm font-medium text-text-secondary hover:text-text-primary">
                  Additional metadata (optional)
                </summary>
                <div className="mt-3 space-y-3">
                  <div>
                    <label className="block text-xs text-text-tertiary mb-1">
                      Key
                    </label>
                    <input
                      type="text"
                      className="input"
                      placeholder="e.g., url, author"
                      value={metadata.key || ""}
                      onChange={(e) =>
                        setMetadata({ ...metadata, key: e.target.value })
                      }
                      disabled={isSubmitting}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-text-tertiary mb-1">
                      Value
                    </label>
                    <input
                      type="text"
                      className="input"
                      placeholder="e.g., https://example.com"
                      value={metadata.value || ""}
                      onChange={(e) =>
                        setMetadata({ ...metadata, value: e.target.value })
                      }
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
              </details>
            </div>

            {/* Error */}
            {error && (
              <div className="mb-4 p-3 bg-error/10 text-error rounded-lg text-sm">
                {error}
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-end gap-3">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={closeAddModal}
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary flex items-center gap-2"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                    Adding...
                  </>
                ) : (
                  "Add Strand"
                )}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </motion.div>
  );
}
