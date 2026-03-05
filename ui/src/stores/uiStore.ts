import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { UIStore, BottomSheetDetent } from "../types";

const initialState: UIStore = {
  searchTrayOpen: false,
  bottomSheetOpen: false,
  bottomSheetDetent: "peek",
  addModalOpen: false,
  selectedTag: null,
  openSearchTray: () => {},
  closeSearchTray: () => {},
  toggleSearchTray: () => {},
  openBottomSheet: () => {},
  closeBottomSheet: () => {},
  setBottomSheetDetent: () => {},
  openAddModal: () => {},
  closeAddModal: () => {},
  toggleAddModal: () => {},
  selectTag: () => {},
  resetUI: () => {},
};

export const uiStore = create<UIStore>()(
  devtools(
    (set) => ({
      ...initialState,

      // Search tray
      openSearchTray: () => set({ searchTrayOpen: true }),
      closeSearchTray: () => set({ searchTrayOpen: false }),
      toggleSearchTray: () =>
        set((state) => ({ searchTrayOpen: !state.searchTrayOpen })),

      // Bottom sheet
      openBottomSheet: (tag?: string) =>
        set({
          bottomSheetOpen: true,
          selectedTag: tag || null,
          bottomSheetDetent: "half",
        }),
      closeBottomSheet: () =>
        set({ bottomSheetOpen: false, selectedTag: null }),
      setBottomSheetDetent: (detent: BottomSheetDetent) =>
        set({ bottomSheetDetent: detent }),

      // Add strand modal
      openAddModal: () => set({ addModalOpen: true }),
      closeAddModal: () => set({ addModalOpen: false }),
      toggleAddModal: () =>
        set((state) => ({ addModalOpen: !state.addModalOpen })),

      // Tag selection
      selectTag: (tag: string | null) => set({ selectedTag: tag }),

      // Reset UI state
      resetUI: () => set(initialState),
    }),
    { name: "ui-store" },
  ),
);
