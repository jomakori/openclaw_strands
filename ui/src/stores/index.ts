import { create } from 'zustand';
import { strandsStore } from './strandsStore';
import { tagsStore } from './tagsStore';
import { uiStore } from './uiStore';

// Re-export individual stores
export { strandsStore, tagsStore, uiStore };

// Convenience hooks
export const useStrandsStore = strandsStore;
export const useTagsStore = tagsStore;
export const useUIStore = uiStore;

// Combined store (optional, for debugging)
export const useStore = create((set, get) => ({
  ...strandsStore(set, get),
  ...tagsStore(set, get),
  ...uiStore(set, get),
}));
