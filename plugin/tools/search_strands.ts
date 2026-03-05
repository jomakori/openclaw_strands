import { z } from "zod";
import { openclawClient } from "../utils/openclaw_client";
import { StrandSchema } from "../models/strand";

/**
 * Input schema for search_strands tool
 */
export const SearchStrandsInputSchema = z.object({
  query: z.string().default(""),
  tags: z.array(z.string()).default([]),
  limit: z.number().int().min(1).max(100).default(20),
  cursor: z.string().optional(),
  sort_by: z
    .enum(["created_at", "updated_at", "relevance"])
    .default("created_at"),
  sort_order: z.enum(["asc", "desc"]).default("desc"),
  content_type: z.enum(["text", "link", "image", "file"]).optional(),
  source: z
    .enum(["manual", "whatsapp", "telegram", "slack", "import", "api"])
    .optional(),
});

export type SearchStrandsInput = z.infer<typeof SearchStrandsInputSchema>;

/**
 * Output schema for search_strands tool
 */
export const SearchStrandsOutputSchema = z.object({
  strands: z.array(StrandSchema),
  total: z.number().int().min(0),
  limit: z.number().int().min(1),
  cursor: z.string().optional(),
  has_more: z.boolean(),
});

export type SearchStrandsOutput = z.infer<typeof SearchStrandsOutputSchema>;

/**
 * Search strands with filters and pagination.
 *
 * This tool searches for strands matching the given query and filters,
 * with support for pagination via cursor.
 */
export async function search_strands(
  input: SearchStrandsInput,
): Promise<SearchStrandsOutput> {
  // Validate input
  const validated = SearchStrandsInputSchema.parse(input);

  // Build filter for OpenClaw memory query
  const filter: Record<string, any> = {};

  // Text search (if query provided)
  if (validated.query.trim()) {
    filter.$text = { $search: validated.query };
  }

  // Tag filter (if tags provided)
  if (validated.tags.length > 0) {
    filter.tags = { $all: validated.tags };
  }

  // Content type filter
  if (validated.content_type) {
    filter.content_type = validated.content_type;
  }

  // Source filter
  if (validated.source) {
    filter.source = validated.source;
  }

  // Build sort options
  const sort: Record<string, 1 | -1> = {};
  if (validated.sort_by === "relevance" && validated.query.trim()) {
    // For relevance sorting with text search, we can't use textScore in mock
    // Use created_at desc as fallback for mock implementation
    sort.created_at = -1;
  } else {
    // For other sorts, use the specified field
    sort[validated.sort_by] = validated.sort_order === "asc" ? 1 : -1;
  }

  console.log(`🔍 Searching strands with filter:`, filter);
  console.log(`   Limit: ${validated.limit}, Sort:`, sort);

  // Query OpenClaw memory
  const strands = await openclawClient.memory_query({
    collection: "strands",
    filter,
    limit: validated.limit,
    cursor: validated.cursor,
    sort,
  });

  // For mock implementation, generate some example strands
  const mockStrands =
    strands.length > 0 ? strands : generateMockStrands(validated.limit);

  // Calculate total (mock - in real implementation would come from query)
  const total = mockStrands.length;

  // Generate next cursor if we have results
  const has_more = mockStrands.length === validated.limit;
  const cursor = has_more ? `cursor_${Date.now()}` : undefined;

  return {
    strands: mockStrands,
    total,
    limit: validated.limit,
    cursor,
    has_more,
  };
}

/**
 * Generate mock strands for development/demo purposes
 */
function generateMockStrands(count: number): any[] {
  const mockStrands = [];
  const now = new Date();

  const sampleTitles = [
    "AI Research Notes",
    "Web Development Best Practices",
    "Machine Learning Pipeline",
    "React Component Architecture",
    "TypeScript Type Safety",
    "Database Optimization Techniques",
    "Cloud Infrastructure Design",
    "Mobile App UX Patterns",
    "API Design Principles",
    "DevOps Automation Strategies",
  ];

  const sampleTags = [
    ["ai", "research", "ml"],
    ["web", "development", "best-practices"],
    ["machine-learning", "pipeline", "data"],
    ["react", "frontend", "components"],
    ["typescript", "typing", "safety"],
    ["database", "optimization", "performance"],
    ["cloud", "infrastructure", "aws"],
    ["mobile", "ux", "design"],
    ["api", "design", "rest"],
    ["devops", "automation", "ci-cd"],
  ];

  const contentTypes: Array<"text" | "link" | "image" | "file"> = [
    "text",
    "link",
    "text",
    "text",
    "link",
  ];
  const sources: Array<
    "manual" | "whatsapp" | "telegram" | "slack" | "import"
  > = ["manual", "import", "manual", "slack", "whatsapp"];

  for (let i = 0; i < count; i++) {
    const titleIndex = i % sampleTitles.length;
    const daysAgo = Math.floor(Math.random() * 30);
    const created_at = new Date(
      now.getTime() - daysAgo * 24 * 60 * 60 * 1000,
    ).toISOString();

    mockStrands.push({
      id: `mock_strand_${i + 1}`,
      title: sampleTitles[titleIndex],
      content: `This is mock content for ${sampleTitles[titleIndex].toLowerCase()}. It contains example text for development and testing purposes.`,
      tags: sampleTags[titleIndex],
      external_url: i % 3 === 0 ? "https://example.com/article" : null,
      content_type: contentTypes[i % contentTypes.length],
      source: sources[i % sources.length],
      summary: `Mock summary for ${sampleTitles[titleIndex]}`,
      created_at,
      updated_at: created_at,
      enriched_at: created_at,
      metadata: {
        mock: true,
        index: i,
      },
    });
  }

  return mockStrands;
}

/**
 * Example usage:
 *
 * ```typescript
 * const result = await search_strands({
 *   query: 'AI research',
 *   tags: ['ai', 'ml'],
 *   limit: 10,
 *   sort_by: 'created_at',
 *   sort_order: 'desc',
 * });
 *
 * console.log(result.strands.length); // Number of strands found
 * console.log(result.has_more); // Whether there are more results
 * ```
 */
