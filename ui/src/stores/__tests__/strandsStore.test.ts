import { describe, it, expect, vi, beforeEach } from "vitest";
import { strandsStore } from "../strandsStore";
import * as strandsApi from "../../api/strands";
import type { Strand, CreateStrandInput } from "../../types";

// Mock the API module
vi.mock("../../api/strands", () => ({
  searchStrands: vi.fn(),
  createStrand: vi.fn(),
  getStrand: vi.fn(),
  updateStrand: vi.fn(),
  deleteStrand: vi.fn(),
}));

describe("strandsStore", () => {
  beforeEach(() => {
    // Reset the store to initial state
    strandsStore.setState(strandsStore.getInitialState());
    vi.clearAllMocks();
  });

  it("should have initial state", () => {
    const state = strandsStore.getState();
    expect(state.strands.size).toBe(0);
    expect(state.searchResults).toEqual([]);
    expect(state.isLoading).toBe(false);
    expect(state.error).toBe(null);
  });

  describe("fetchStrands", () => {
    it("should fetch strands and update store", async () => {
      const mockStrands: Strand[] = [
        {
          id: "1",
          raw_content: "Test content",
          content_type: "text",
          summary: null,
          tags: ["test"],
          source: "manual",
          created_at: "2024-01-01T00:00:00Z",
          enriched_at: null,
          metadata: {},
        },
        {
          id: "2",
          raw_content: "Another content",
          content_type: "text",
          summary: null,
          tags: [],
          source: "manual",
          created_at: "2024-01-01T00:00:00Z",
          enriched_at: null,
          metadata: {},
        },
      ];
      const mockResult = { strands: mockStrands, cursor: null, total: 2 };
      (strandsApi.searchStrands as any).mockResolvedValue(mockResult);

      await strandsStore.getState().fetchStrands("test", ["tag"]);

      expect(strandsApi.searchStrands).toHaveBeenCalledWith({
        query: "test",
        tags: ["tag"],
      });
      const state = strandsStore.getState();
      expect(state.strands.size).toBe(2);
      expect(state.strands.get("1")).toEqual(mockStrands[0]);
      expect(state.searchResults).toEqual(["1", "2"]);
      expect(state.isLoading).toBe(false);
      expect(state.error).toBe(null);
    });

    it("should handle fetch error", async () => {
      const error = new Error("Network error");
      (strandsApi.searchStrands as any).mockRejectedValue(error);

      await strandsStore.getState().fetchStrands();

      expect(strandsApi.searchStrands).toHaveBeenCalled();
      const state = strandsStore.getState();
      expect(state.error).toBe("Network error");
      expect(state.isLoading).toBe(false);
    });
  });

  describe("createStrand", () => {
    it("should create strand and return id", async () => {
      const mockInput: CreateStrandInput = {
        raw_content: "New content",
        content_type: "text",
        source: "manual",
        metadata: {},
      };
      const mockResponse = { strand_id: "new-id", enrichment_queued: true };
      (strandsApi.createStrand as any).mockResolvedValue(mockResponse);

      const result = await strandsStore.getState().createStrand(mockInput);

      expect(strandsApi.createStrand).toHaveBeenCalledWith(mockInput);
      expect(result).toBe("new-id");
      const state = strandsStore.getState();
      expect(state.isLoading).toBe(false);
    });

    it("should handle creation error", async () => {
      const error = new Error("Creation failed");
      (strandsApi.createStrand as any).mockRejectedValue(error);

      await strandsStore.getState().createStrand({
        raw_content: "",
        content_type: "text",
        source: "manual",
      });

      const state = strandsStore.getState();
      expect(state.error).toBe("Creation failed");
    });
  });

  describe("clearSearch", () => {
    it("should clear search results", () => {
      // First set some search results
      const mockStrand: Strand = {
        id: "1",
        raw_content: "Test",
        content_type: "text",
        summary: null,
        tags: [],
        source: "manual",
        created_at: "2024-01-01T00:00:00Z",
        enriched_at: null,
        metadata: {},
      };
      strandsStore.setState({
        searchResults: ["1", "2"],
        strands: new Map([["1", mockStrand]]),
      });

      strandsStore.getState().clearSearch();

      const state = strandsStore.getState();
      expect(state.searchResults).toEqual([]);
      // strands map should remain unchanged
      expect(state.strands.size).toBe(1);
    });
  });
});
