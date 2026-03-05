import { useEffect } from "react";
import { useTagsStore, useStrandsStore, useUIStore } from "./stores";
import TagWebCanvas from "./components/TagWebCanvas/TagWebCanvas";
import BottomSheet from "./components/BottomSheet/BottomSheet";
import SearchTray from "./components/SearchTray/SearchTray";
import AddStrandModal from "./components/AddStrandModal/AddStrandModal";
import { Toaster } from "react-hot-toast";

function App() {
  const { fetchTags } = useTagsStore();
  const { fetchStrands } = useStrandsStore();
  const { searchTrayOpen, bottomSheetOpen, addModalOpen } = useUIStore();

  // Initial data fetching
  useEffect(() => {
    fetchTags();
    fetchStrands("", []);
  }, [fetchTags, fetchStrands]);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-background text-text-primary">
      {/* Main Tag Web Canvas */}
      <TagWebCanvas />

      {/* Search Tray (pull-down) */}
      <SearchTray />

      {/* Bottom Sheet for tag details */}
      {bottomSheetOpen && <BottomSheet />}

      {/* Add Strand Modal */}
      {addModalOpen && <AddStrandModal />}

      {/* Floating Action Button for adding strands */}
      <button
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary-500 text-white shadow-lg transition-transform hover:scale-105 active:scale-95"
        onClick={() => useUIStore.getState().openAddModal()}
        aria-label="Add new strand"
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
      </button>

      {/* Toast notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          className: "dark:bg-surface-dark dark:text-text-primary",
          duration: 3000,
        }}
      />

      {/* App header */}
      <header className="absolute top-0 left-0 right-0 z-40 flex items-center justify-between p-4">
        <h1 className="text-xl font-semibold tracking-tight">Strands</h1>
        <button
          className="rounded-lg p-2 hover:bg-surface"
          onClick={() => useUIStore.getState().toggleSearchTray()}
          aria-label="Search"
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
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </button>
      </header>
    </div>
  );
}

export default App;
