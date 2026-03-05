import { useEffect, useState, useCallback } from "react";
import {
  searchStrands,
  createStrand as apiCreateStrand,
  getStrand as apiGetStrand,
} from "../api/strands";
import { Strand, SearchStrandsInput, CreateStrandInput } from "../types";

export interface UseStrandsOptions {
  query?: string;
  tags?: string[];
  limit?: number;
  autoFetch?: boolean;
}

export interface UseStrandsReturn {
  // Data
  strands: Strand[];
  strand: Strand | null;
  // Loading & error states
  isLoading: boolean;
  isFetching: boolean;
  isCreating: boolean;
  error: string | null;
  // Actions
  fetchStrands: (options?: SearchStrandsInput) => Promise<void>;
  fetchMore: () => Promise<void>;
  createStrand: (input: CreateStrandInput) => Promise<string>;
  getStrand: (id: string) => Promise<Strand | null>;
  clearError: () => void;
  reset: () => void;
  // Pagination
  hasMore: boolean;
  cursor: string | null;
  total: number;
}

/**
 * A hook for fetching, creating, and managing strands with pagination support.
 */
export function useStrands(options: UseStrandsOptions = {}): UseStrandsReturn {
  const { query = "", tags = [], limit = 20, autoFetch = true } = options;

  const [strands, setStrands] = useState<Strand[]>([]);
  const [strand, setStrand] = useState<Strand | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const fetchStrands = useCallback(
    async (overrideOptions?: SearchStrandsInput) => {
      const effectiveQuery = overrideOptions?.query ?? query;
      const effectiveTags = overrideOptions?.tags ?? tags;
      const effectiveLimit = overrideOptions?.limit ?? limit;
      const effectiveCursor = overrideOptions?.cursor ?? undefined;

      // If cursor is undefined, we're starting a new search
      if (effectiveCursor === undefined) {
        setIsLoading(true);
      } else {
        setIsFetching(true);
      }
      setError(null);

      try {
        const result = await searchStrands({
          query: effectiveQuery,
          tags: effectiveTags,
          limit: effectiveLimit,
          cursor: effectiveCursor,
        });
        if (effectiveCursor === undefined) {
          setStrands(result.strands);
        } else {
          setStrands((prev) => [...prev, ...result.strands]);
        }
        setCursor(result.cursor);
        setTotal(result.total);
        setHasMore(
          result.cursor !== null && result.strands.length === effectiveLimit,
        );
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to fetch strands",
        );
        console.error("Failed to fetch strands:", err);
      } finally {
        setIsLoading(false);
        setIsFetching(false);
      }
    },
    [query, tags, limit],
  );

  const fetchMore = useCallback(async () => {
    if (!hasMore || isFetching || isLoading) return;
    await fetchStrands({ query, tags, limit, cursor: cursor ?? undefined });
  }, [
    hasMore,
    isFetching,
    isLoading,
    fetchStrands,
    query,
    tags,
    limit,
    cursor,
  ]);

  const createStrand = useCallback(
    async (input: CreateStrandInput): Promise<string> => {
      setIsCreating(true);
      setError(null);
      try {
        const result = await apiCreateStrand(input);
        // Optionally refetch strands to include the new one
        // For now, just return the ID
        return result.strand_id;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to create strand",
        );
        console.error("Failed to create strand:", err);
        throw err;
      } finally {
        setIsCreating(false);
      }
    },
    [],
  );

  const getStrand = useCallback(async (id: string): Promise<Strand | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const strand = await apiGetStrand(id);
      setStrand(strand);
      return strand;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch strand");
      console.error("Failed to fetch strand:", err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);
  const reset = useCallback(() => {
    setStrands([]);
    setStrand(null);
    setCursor(null);
    setTotal(0);
    setHasMore(true);
    setError(null);
  }, []);

  // Auto-fetch on mount or when query/tags change
  useEffect(() => {
    if (autoFetch) {
      fetchStrands({ query, tags, limit, cursor: undefined });
    }
  }, [autoFetch, query, tags, limit, fetchStrands]);

  return {
    strands,
    strand,
    isLoading,
    isFetching,
    isCreating,
    error,
    fetchStrands,
    fetchMore,
    createStrand,
    getStrand,
    clearError,
    reset,
    hasMore,
    cursor,
    total,
  };
}

/**
 * A simplified hook for fetching a single strand by ID.
 */
export function useStrand(id: string | null) {
  const [strand, setStrand] = useState<Strand | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStrand = useCallback(async (strandId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await apiGetStrand(strandId);
      setStrand(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch strand");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (id) {
      fetchStrand(id);
    }
  }, [id, fetchStrand]);

  return { strand, isLoading, error, refetch: () => id && fetchStrand(id) };
}
