import { z } from "zod";
import { openclawClient } from "../utils/openclaw_client";
import { StrandSchema } from "../models/strand";

/**
 * Input schema for create_strand tool
 */
export const CreateStrandInputSchema = z.object({
  title: z.string().min(1, "Title cannot be empty."),
  content: z.string().min(1, "Content cannot be empty."),
  tags: z.array(z.string()).default([]),
  external_url: z.string().url().nullable().default(null),
  content_type: z.enum(["text", "link", "image", "file"]).default("text"),
  source: z
    .enum(["manual", "whatsapp", "telegram", "slack", "import", "api"])
    .default("manual"),
  metadata: z.record(z.any()).default({}),
});

export type CreateStrandInput = z.infer<typeof CreateStrandInputSchema>;

/**
 * Output schema for create_strand tool
 */
export const CreateStrandOutputSchema = z.object({
  strand_id: z.string(),
  enrichment_queued: z.boolean(),
});

export type CreateStrandOutput = z.infer<typeof CreateStrandOutputSchema>;

/**
 * Create a new strand and queue it for AI enrichment.
 *
 * This tool:
 * 1. Stores the strand in OpenClaw memory
 * 2. Triggers async enrichment (tags + summary via OpenClaw AI)
 * 3. Returns immediately with strand ID
 */
export async function create_strand(
  input: CreateStrandInput,
): Promise<CreateStrandOutput> {
  // Validate input
  const validated = CreateStrandInputSchema.parse(input);

  // Create strand data
  const now = new Date().toISOString();
  const strand_data = {
    title: validated.title,
    content: validated.content,
    tags: validated.tags,
    external_url: validated.external_url,
    content_type: validated.content_type,
    source: validated.source,
    metadata: validated.metadata,
    summary: null,
    created_at: now,
    updated_at: now,
    enriched_at: null,
  };

  // Store in OpenClaw memory
  const strand_id = await openclawClient.memory_create({
    collection: "strands",
    data: strand_data,
  });

  console.log(`✅ Created strand: ${strand_id}`);

  // Queue enrichment (non-blocking)
  try {
    await openclawClient.ai_enrich_async({
      collection: "strands",
      id: strand_id,
      tasks: ["generate_tags", "generate_summary"],
    });
    console.log(`🔮 Enrichment queued for strand: ${strand_id}`);
  } catch (error) {
    console.warn(
      `⚠️  Failed to queue enrichment for strand ${strand_id}:`,
      error,
    );
    // Continue anyway - strand was created successfully
  }

  return {
    strand_id,
    enrichment_queued: true,
  };
}

/**
 * Example usage:
 *
 * ```typescript
 * const result = await create_strand({
 *   title: 'AI Research Notes',
 *   content: 'Recent breakthroughs in transformer architectures...',
 *   tags: ['ai', 'research', 'transformers'],
 *   content_type: 'text',
 *   source: 'manual',
 * });
 *
 * console.log(result); // { strand_id: '...', enrichment_queued: true }
 * ```
 */
