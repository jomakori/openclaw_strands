import { apiGet } from './client';
import type { GetTagStatsOutput, TagStat } from '../types';

// Get tag statistics
export async function getTagStats(): Promise<GetTagStatsOutput> {
  return apiGet<GetTagStatsOutput>('/tags');
}

// Get tag statistics with optional limit
export async function getTopTags(limit?: number): Promise<TagStat[]> {
  const params = limit ? { limit: limit.toString() } : undefined;
  const result = await apiGet<GetTagStatsOutput>('/tags', params);
  return result.tags.slice(0, limit);
}

// Get strands for a specific tag (alias to strands API)
export { getStrandsByTag } from './strands';
