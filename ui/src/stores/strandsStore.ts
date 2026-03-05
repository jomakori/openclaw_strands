import { create } from "zustand";
import { devtools } from "zustand/middleware";
import {
  searchStrands,
  createStrand,
  getStrand,
  updateStrand,
  deleteStrand,
} from "../api/strands";
import type { Strand, StrandsStore, CreateStrandInput } from "../types";

const initialState: StrandsStore = {
  strands: new Map(),
  searchResults: [],
  isLoading: false,
  error: null,
  fetchStrands: async () => {},
  createStrand: async () => "",
  getStrand: () => undefined,
  clearSearch: () => {},
  clearError: () => {},
  reset: () => {},
};

export const strandsStore = create<StrandsStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // Fetch strands with search
      fetchStrands: async (query = "", tags: string[] = []) => {
        set({ isLoading: true, error: null });
        try {
          const result = await searchStrands({ query, tags });
          const newMap = new Map(get().strands);
          result.strands.forEach((strand) => newMap.set(strand.id, strand));
          set({
            strands: newMap,
            searchResults: result.strands.map((s) => s.id),
            isLoading: false,
          });
        } catch (error) {
          set({ error: (error as Error).message, isLoading: false });
        }
      },

      // Create a new strand
      createStrand: async (input: CreateStrandInput) => {
        set({ isLoading: true, error: null });
        try {
          const result = await createStrand(input);
          // The strand will be enriched asynchronously; we can optionally fetch it later
          set({ isLoading: false });
          return result.strand_id;
        } catch (error) {
          set({ error: (error as Error).message, isLoading: false });
          // Do not throw to keep consistency with fetchStrands error handling
          return "";
        }
      },

      // Get a single strand (from cache or fetch)
      getStrand: (id: string) => {
        return get().strands.get(id);
      },

      // Clear search results
      clearSearch: () => {
        set({ searchResults: [] });
      },

      // Fetch a single strand by ID (force refresh)
      fetchStrand: async (id: string) => {
        set({ isLoading: true, error: null });
        try {
          const strand = await getStrand(id);
          const newMap = new Map(get().strands);
          newMap.set(strand.id, strand);
          set({ strands: newMap, isLoading: false });
          return strand;
        } catch (error) {
          set({ error: (error as Error).message, isLoading: false });
          throw error;
        }
      },

      // Update a strand
      updateStrand: async (id: string, data: Partial<Strand>) => {
        set({ isLoading: true, error: null });
        try {
          const updated = await updateStrand(id, data);
          const newMap = new Map(get().strands);
          newMap.set(updated.id, updated);
          set({ strands: newMap, isLoading: false });
          return updated;
        } catch (error) {
          set({ error: (error as Error).message, isLoading: false });
          throw error;
        }
      },

      // Delete a strand
      deleteStrand: async (id: string) => {
        set({ isLoading: true, error: null });
        try {
          await deleteStrand(id);
          const newMap = new Map(get().strands);
          newMap.delete(id);
          const newResults = get().searchResults.filter((sid) => sid !== id);
          set({ strands: newMap, searchResults: newResults, isLoading: false });
        } catch (error) {
          set({ error: (error as Error).message, isLoading: false });
          throw error;
        }
      },

      // Clear error
      clearError: () => set({ error: null }),

      // Reset to initial state
      reset: () => set(initialState),
    }),
    { name: "strands-store" },
  ),
);
