import { z } from "zod";

/**
 * @typedef {object} TagStats
 * @property {string} tag - The tag name.
 * @property {number} count - The number of strands associated with the tag.
 * @property {string} last_used_at - ISO timestamp of the most recent strand using this tag.
 * @property {number} ai_generated_count - Number of strands where this tag was AI-generated.
 */
export const TagStatsSchema = z.object({
  tag: z.string().min(1),
  count: z.number().int().min(0),
  last_used_at: z.string().datetime().optional(),
  ai_generated_count: z.number().int().min(0).optional(),
});

export type TagStats = z.infer<typeof TagStatsSchema>;

export const GetTagsResponseSchema = z.array(TagStatsSchema);
export type GetTagsResponse = z.infer<typeof GetTagsResponseSchema>;
