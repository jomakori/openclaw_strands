import { z } from 'zod';

/**
 * @typedef {object} TagStats
 * @property {string} tag - The tag name.
 * @property {number} count - The number of strands associated with the tag.
 */
export const TagStatsSchema = z.object({
  tag: z.string().min(1),
  count: z.number().int().min(0),
});

export type TagStats = z.infer<typeof TagStatsSchema>;

export const GetTagsResponseSchema = z.array(TagStatsSchema);
export type GetTagsResponse = z.infer<typeof GetTagsResponseSchema>;
