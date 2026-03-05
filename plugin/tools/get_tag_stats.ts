import { z } from "zod";
import { openclawClient } from "../utils/openclaw_client";
import { TagStatsSchema, GetTagsResponseSchema } from "../models/tag";

/**
 * Input schema for get_tag_stats tool
 */
export const GetTagStatsInputSchema = z.object({
  limit: z.number().int().min(1).max(1000).default(500),
  min_count: z.number().int().min(1).default(1),
  sort_by: z.enum(["count", "tag", "last_used"]).default("count"),
  sort_order: z.enum(["asc", "desc"]).default("desc"),
  include_ai_generated: z.boolean().default(true),
});

export type GetTagStatsInput = z.infer<typeof GetTagStatsInputSchema>;

/**
 * Output schema for get_tag_stats tool
 */
export const GetTagStatsOutputSchema = z.object({
  tags: z.array(TagStatsSchema),
  total_tags: z.number().int().min(0),
  total_strands: z.number().int().min(0),
  ai_generated_count: z.number().int().min(0).optional(),
});

export type GetTagStatsOutput = z.infer<typeof GetTagStatsOutputSchema>;

/**
 * Aggregate tag statistics from all strands.
 *
 * This tool uses OpenClaw memory aggregation to count tag occurrences
 * and provide statistics for the tag web visualization.
 */
export async function get_tag_stats(
  input: Partial<GetTagStatsInput> = {},
): Promise<GetTagStatsOutput> {
  // Validate input (with defaults)
  const validated = GetTagStatsInputSchema.parse(input);

  console.log(
    `📊 Getting tag statistics (limit: ${validated.limit}, min_count: ${validated.min_count})`,
  );

  // Build aggregation pipeline
  const pipeline = [
    // Unwind tags array to get one document per tag
    { $unwind: "$tags" },

    // Group by tag and count occurrences
    {
      $group: {
        _id: "$tags",
        count: { $sum: 1 },
        last_used_at: { $max: "$created_at" },
        // For future: track AI-generated tags
        ai_generated_count: {
          $sum: {
            $cond: [{ $ifNull: ["$metadata.ai_generated", false] }, 1, 0],
          },
        },
      },
    },

    // Filter by minimum count
    { $match: { count: { $gte: validated.min_count } } },

    // Sort
    {
      $sort: {
        [validated.sort_by === "count"
          ? "count"
          : validated.sort_by === "tag"
            ? "_id"
            : "last_used_at"]: validated.sort_order === "asc" ? 1 : -1,
      },
    },

    // Limit results
    { $limit: validated.limit },

    // Project to final format
    {
      $project: {
        tag: "$_id",
        count: 1,
        last_used_at: 1,
        ai_generated_count: 1,
        _id: 0,
      },
    },
  ];

  // Aggregate from OpenClaw memory
  const tags = await openclawClient.memory_aggregate({
    collection: "strands",
    pipeline,
  });

  // For mock implementation, generate example tag stats
  const mockTags =
    tags.length > 0 ? tags : generateMockTagStats(validated.limit);

  // Calculate totals
  const total_tags = mockTags.length;
  const total_strands = mockTags.reduce((sum, tag) => sum + tag.count, 0);
  const ai_generated_count = mockTags.reduce(
    (sum, tag) => sum + (tag.ai_generated_count || 0),
    0,
  );

  console.log(`✅ Found ${total_tags} tags across ${total_strands} strands`);

  return {
    tags: mockTags,
    total_tags,
    total_strands,
    ai_generated_count: validated.include_ai_generated
      ? ai_generated_count
      : undefined,
  };
}

/**
 * Generate mock tag statistics for development/demo purposes
 */
function generateMockTagStats(limit: number): any[] {
  const mockTags = [];
  const now = new Date();

  // Popular tech tags with varying counts
  const popularTags = [
    {
      tag: "ai",
      count: 42,
      ai_generated: 35,
      last_used_at: new Date(
        now.getTime() - 0 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    },
    {
      tag: "machine-learning",
      count: 38,
      ai_generated: 30,
      last_used_at: new Date(
        now.getTime() - 1 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    },
    {
      tag: "react",
      count: 35,
      ai_generated: 10,
      last_used_at: new Date(
        now.getTime() - 2 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    },
    {
      tag: "typescript",
      count: 32,
      ai_generated: 8,
      last_used_at: new Date(
        now.getTime() - 3 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    },
    {
      tag: "web",
      count: 28,
      ai_generated: 15,
      last_used_at: new Date(
        now.getTime() - 4 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    },
    {
      tag: "development",
      count: 25,
      ai_generated: 12,
      last_used_at: new Date(
        now.getTime() - 5 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    },
    {
      tag: "python",
      count: 22,
      ai_generated: 18,
      last_used_at: new Date(
        now.getTime() - 6 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    },
    {
      tag: "javascript",
      count: 20,
      ai_generated: 5,
      last_used_at: new Date(
        now.getTime() - 7 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    },
    {
      tag: "database",
      count: 18,
      ai_generated: 10,
      last_used_at: new Date(
        now.getTime() - 8 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    },
    {
      tag: "cloud",
      count: 16,
      ai_generated: 12,
      last_used_at: new Date(
        now.getTime() - 9 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    },
    {
      tag: "api",
      count: 15,
      ai_generated: 8,
      last_used_at: new Date(
        now.getTime() - 10 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    },
    {
      tag: "mobile",
      count: 14,
      ai_generated: 9,
      last_used_at: new Date(
        now.getTime() - 11 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    },
    {
      tag: "ux",
      count: 12,
      ai_generated: 6,
      last_used_at: new Date(
        now.getTime() - 12 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    },
    {
      tag: "design",
      count: 11,
      ai_generated: 7,
      last_used_at: new Date(
        now.getTime() - 13 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    },
    {
      tag: "devops",
      count: 10,
      ai_generated: 8,
      last_used_at: new Date(
        now.getTime() - 14 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    },
    {
      tag: "security",
      count: 9,
      ai_generated: 7,
      last_used_at: new Date(
        now.getTime() - 15 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    },
    {
      tag: "testing",
      count: 8,
      ai_generated: 5,
      last_used_at: new Date(
        now.getTime() - 16 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    },
    {
      tag: "performance",
      count: 7,
      ai_generated: 6,
      last_used_at: new Date(
        now.getTime() - 17 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    },
    {
      tag: "architecture",
      count: 6,
      ai_generated: 5,
      last_used_at: new Date(
        now.getTime() - 18 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    },
    {
      tag: "scalability",
      count: 5,
      ai_generated: 4,
      last_used_at: new Date(
        now.getTime() - 19 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    },
  ];

  // Add some less popular tags
  const otherTags = [
    "research",
    "best-practices",
    "tutorial",
    "documentation",
    "open-source",
    "tools",
    "framework",
    "library",
    "component",
    "state-management",
    "routing",
    "authentication",
    "authorization",
    "deployment",
    "monitoring",
    "logging",
    "analytics",
    "metrics",
    "ci-cd",
    "automation",
    "containerization",
    "microservices",
  ];

  // Combine and limit
  const allTags = [...popularTags];

  otherTags.forEach((tag, index) => {
    if (allTags.length < limit) {
      const count = Math.floor(Math.random() * 4) + 1;
      const ai_generated = Math.floor(Math.random() * count);
      const daysAgo = Math.floor(Math.random() * 30);
      const last_used_at = new Date(
        now.getTime() - daysAgo * 24 * 60 * 60 * 1000,
      ).toISOString();

      allTags.push({
        tag,
        count,
        ai_generated,
        last_used_at,
      });
    }
  });

  // Convert to output format
  return allTags.slice(0, limit).map((tagData) => ({
    tag: tagData.tag,
    count: tagData.count,
    last_used_at:
      tagData.last_used_at ||
      new Date(
        now.getTime() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000,
      ).toISOString(),
    ai_generated_count: tagData.ai_generated,
  }));
}

/**
 * Example usage:
 *
 * ```typescript
 * const result = await get_tag_stats({
 *   limit: 100,
 *   min_count: 2,
 *   sort_by: 'count',
 *   sort_order: 'desc',
 * });
 *
 * console.log(result.total_tags); // Number of unique tags
 * console.log(result.tags[0]); // Most popular tag
 *
 * // For tag web visualization:
 * result.tags.forEach(tag => {
 *   const size = calculateTagSize(tag.count); // Based on popularity
 *   renderTag(tag.tag, size);
 * });
 * ```
 */
