import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { getTagStats } from "../api/tags";
import type { TagStat, TagsStore } from "../types";

const initialState: TagsStore = {
  tags: [],
  selectedTags: new Set(),
  isLoading: false,
  error: null,
  fetchTags: async () => {},
  toggleTag: () => {},
  addTag: () => {},
  removeTag: () => {},
  clearSelection: () => {},
  setSelectedTags: () => {},
  getTag: () => undefined,
  clearError: () => {},
  reset: () => {},
};

export const tagsStore = create<TagsStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // Fetch tag statistics
      fetchTags: async () => {
        set({ isLoading: true, error: null });
        try {
          const result = await getTagStats();
          set({ tags: result.tags, isLoading: false });
        } catch (error) {
          set({ error: (error as Error).message, isLoading: false });
        }
      },

      // Toggle tag selection
      toggleTag: (tag: string) => {
        const selectedTags = new Set(get().selectedTags);
        if (selectedTags.has(tag)) {
          selectedTags.delete(tag);
        } else {
          selectedTags.add(tag);
        }
        set({ selectedTags });
      },

      // Add tag to selection
      addTag: (tag: string) => {
        const selectedTags = new Set(get().selectedTags);
        selectedTags.add(tag);
        set({ selectedTags });
      },

      // Remove tag from selection
      removeTag: (tag: string) => {
        const selectedTags = new Set(get().selectedTags);
        selectedTags.delete(tag);
        set({ selectedTags });
      },

      // Clear all selected tags
      clearSelection: () => {
        set({ selectedTags: new Set() });
      },

      // Set selected tags (replace)
      setSelectedTags: (tags: string[]) => {
        set({ selectedTags: new Set(tags) });
      },

      // Get tag stats for a specific tag
      getTag: (tag: string): TagStat | undefined => {
        return get().tags.find((t) => t.tag === tag);
      },

      // Clear error
      clearError: () => set({ error: null }),

      // Reset to initial state
      reset: () => set(initialState),
    }),
    { name: "tags-store" },
  ),
);
