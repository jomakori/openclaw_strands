import { useEffect, useState, useCallback } from "react";
import { getTagStats } from "../api/tags";
import { TagStat } from "../types";

export interface UseTagsOptions {
  autoFetch?: boolean;
  sortBy?: "count" | "name" | "last_used";
  order?: "asc" | "desc";
  limit?: number;
}

export interface UseTagsReturn {
  // Data
  tags: TagStat[];
  tag: TagStat | null;
  // Loading & error states
  isLoading: boolean;
  isFetching: boolean;
  error: string | null;
  // Actions
  fetchTags: (options?: { force?: boolean }) => Promise<void>;
  getTag: (tagName: string) => TagStat | undefined;
  clearError: () => void;
  reset: () => void;
  // Statistics
  totalTags: number;
  totalUsage: number;
  // Filtering
  searchTags: (query: string) => TagStat[];
  filterByCount: (minCount: number) => TagStat[];
}

/**
 * A hook for fetching and managing tag statistics.
 */
export function useTags(options: UseTagsOptions = {}): UseTagsReturn {
  const { autoFetch = true, sortBy = "count", order = "desc", limit } = options;

  const [tags, setTags] = useState<TagStat[]>([]);
  const [tag, setTag] = useState<TagStat | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalTags, setTotalTags] = useState(0);
  const [totalUsage, setTotalUsage] = useState(0);

  const fetchTags = useCallback(
    async (fetchOptions?: { force?: boolean }) => {
      if (tags.length > 0 && !fetchOptions?.force) {
        // Already have tags, skip unless forced
        return;
      }
      setIsLoading(true);
      setError(null);
      try {
        const result = await getTagStats();
        setTags(result.tags);
        setTotalTags(result.total_tags);
        setTotalUsage(result.tags.reduce((sum, t) => sum + t.count, 0));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch tags");
        console.error("Failed to fetch tags:", err);
      } finally {
        setIsLoading(false);
      }
    },
    [tags.length],
  );

  const getTag = useCallback(
    (tagName: string): TagStat | undefined => {
      return tags.find((t) => t.tag === tagName);
    },
    [tags],
  );

  const clearError = useCallback(() => setError(null), []);
  const reset = useCallback(() => {
    setTags([]);
    setTag(null);
    setTotalTags(0);
    setTotalUsage(0);
    setError(null);
  }, []);

  const searchTags = useCallback(
    (query: string): TagStat[] => {
      const lowerQuery = query.toLowerCase();
      return tags.filter((t) => t.tag.toLowerCase().includes(lowerQuery));
    },
    [tags],
  );

  const filterByCount = useCallback(
    (minCount: number): TagStat[] => {
      return tags.filter((t) => t.count >= minCount);
    },
    [tags],
  );

  // Sort tags based on options
  const sortedTags = useCallback(() => {
    const sorted = [...tags];
    sorted.sort((a, b) => {
      let aVal: string | number | null = a.tag;
      let bVal: string | number | null = b.tag;
      if (sortBy === "count") {
        aVal = a.count;
        bVal = b.count;
      } else if (sortBy === "last_used") {
        aVal = a.last_used_at ? new Date(a.last_used_at).getTime() : 0;
        bVal = b.last_used_at ? new Date(b.last_used_at).getTime() : 0;
      }
      if (typeof aVal === "number" && typeof bVal === "number") {
        return order === "asc" ? aVal - bVal : bVal - aVal;
      }
      if (typeof aVal === "string" && typeof bVal === "string") {
        return order === "asc"
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }
      return 0;
    });
    if (limit && limit > 0) {
      return sorted.slice(0, limit);
    }
    return sorted;
  }, [tags, sortBy, order, limit]);

  // Auto-fetch on mount
  useEffect(() => {
    if (autoFetch) {
      fetchTags();
    }
  }, [autoFetch, fetchTags]);

  return {
    tags: sortedTags(),
    tag,
    isLoading,
    isFetching,
    error,
    fetchTags,
    getTag,
    clearError,
    reset,
    totalTags,
    totalUsage,
    searchTags,
    filterByCount,
  };
}

/**
 * A simplified hook for fetching a single tag by name.
 */
export function useTag(tagName: string | null) {
  const [tag, setTag] = useState<TagStat | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTag = useCallback(async (name: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await getTagStats();
      const found = result.tags.find((t) => t.tag === name);
      if (found) {
        setTag(found);
      } else {
        setError(`Tag "${name}" not found`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch tag");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tagName) {
      fetchTag(tagName);
    }
  }, [tagName, fetchTag]);

  return { tag, isLoading, error, refetch: () => tagName && fetchTag(tagName) };
}
