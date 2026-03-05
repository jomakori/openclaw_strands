// Strand data model
export interface Strand {
  id: string;
  raw_content: string;
  content_type: "text" | "image" | "link" | "file";

  // AI-enriched fields
  summary: string | null;
  tags: string[];

  // Metadata
  source: "manual" | "whatsapp" | "telegram" | "slack" | "import" | "api";
  created_at: string; // ISO 8601
  enriched_at: string | null; // ISO 8601

  metadata: {
    // For chat imports
    chat_id?: string;
    chat_name?: string;
    sender?: string;

    // For links
    url?: string;
    title?: string;

    // For files
    file_path?: string;
    file_type?: string;

    // Custom fields
    [key: string]: any;
  };

  user_id?: string; // For multi-user support (future)
}

// Tag statistics
export interface TagStat {
  tag: string;
  count: number;
  last_used_at: string | null;
  ai_generated?: boolean; // Future: track provenance
}

// API request/response types
export interface CreateStrandInput {
  raw_content: string;
  content_type?: "text" | "image" | "link" | "file";
  source?: "manual" | "whatsapp" | "telegram" | "slack" | "import" | "api";
  metadata?: Record<string, any>;
}

export interface CreateStrandOutput {
  strand_id: string;
  enrichment_queued: boolean;
}

export interface SearchStrandsInput {
  query?: string;
  tags?: string[];
  limit?: number;
  cursor?: string;
}

export interface SearchStrandsOutput {
  strands: Strand[];
  cursor: string | null;
  total: number;
}

export interface GetTagStatsOutput {
  tags: TagStat[];
  total_tags: number;
}

// Chat import types
export interface ChatImportRequest {
  platform:
    | "whatsapp"
    | "telegram"
    | "slack"
    | "discord"
    | "imessage"
    | "signal"
    | "email";
  chat_id: string;
  chat_name: string;
  filters?: {
    date_from?: string;
    date_to?: string;
    keywords?: string[];
    exclude_keywords?: string[];
    sender_filter?: string[];
    max_messages?: number;
  };
  create_strand_per: "message" | "conversation" | "day";
  sync_enabled?: boolean;
  sync_interval_hours?: number;
}

export interface ChatImportResponse {
  import_id: string;
  imported_count: number;
  failed_count: number;
  enrichment_queued: number;
  chat_name: string;
  platform: string;
  sync_status?: "active" | "disabled";
}

// UI state types
export type BottomSheetDetent = "peek" | "half" | "full";

export interface UIState {
  searchTrayOpen: boolean;
  bottomSheetOpen: boolean;
  bottomSheetDetent: BottomSheetDetent;
  addModalOpen: boolean;
  selectedTag: string | null;
}

// Store types
export interface StrandsState {
  strands: Map<string, Strand>;
  searchResults: string[];
  isLoading: boolean;
  error: string | null;
}

export interface StrandsActions {
  fetchStrands: (query?: string, tags?: string[]) => Promise<void>;
  createStrand: (input: CreateStrandInput) => Promise<string>;
  getStrand: (id: string) => Strand | undefined;
  clearSearch: () => void;
  clearError: () => void;
  reset: () => void;
}

export type StrandsStore = StrandsState & StrandsActions;

export interface TagsState {
  tags: TagStat[];
  selectedTags: Set<string>;
  isLoading: boolean;
  error: string | null;
}

export interface TagsActions {
  fetchTags: () => Promise<void>;
  toggleTag: (tag: string) => void;
  addTag: (tag: string) => void;
  removeTag: (tag: string) => void;
  clearSelection: () => void;
  setSelectedTags: (tags: string[]) => void;
  getTag: (tag: string) => TagStat | undefined;
  clearError: () => void;
  reset: () => void;
}

export type TagsStore = TagsState & TagsActions;

export interface UIActions {
  openSearchTray: () => void;
  closeSearchTray: () => void;
  toggleSearchTray: () => void;
  openBottomSheet: (tag?: string) => void;
  closeBottomSheet: () => void;
  setBottomSheetDetent: (detent: BottomSheetDetent) => void;
  openAddModal: () => void;
  closeAddModal: () => void;
  toggleAddModal: () => void;
  selectTag: (tag: string | null) => void;
  resetUI: () => void;
}

export type UIStore = UIState & UIActions;
