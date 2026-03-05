import { z } from "zod";
import { openclawClient } from "../utils/openclaw_client";
import { StrandSchema } from "../models/strand";

/**
 * Input schema for get_strand tool
 */
export const GetStrandInputSchema = z.object({
  strand_id: z.string().min(1, "Strand ID is required"),
});

export type GetStrandInput = z.infer<typeof GetStrandInputSchema>;

/**
 * Output schema for get_strand tool
 */
export const GetStrandOutputSchema = StrandSchema.nullable();

export type GetStrandOutput = z.infer<typeof GetStrandOutputSchema>;

/**
 * Get a single strand by ID.
 *
 * This tool fetches a strand from OpenClaw memory by its ID.
 * Returns null if the strand is not found.
 */
export async function get_strand(
  input: GetStrandInput,
): Promise<GetStrandOutput> {
  // Validate input
  const validated = GetStrandInputSchema.parse(input);

  console.log(`🔍 Fetching strand: ${validated.strand_id}`);

  // Fetch from OpenClaw memory
  const strand = await openclawClient.memory_get(
    "strands",
    validated.strand_id,
  );

  if (!strand) {
    console.log(`❌ Strand not found: ${validated.strand_id}`);
    return null;
  }

  console.log(`✅ Found strand: ${strand.title || validated.strand_id}`);
  return strand;
}

/**
 * Example usage:
 *
 * ```typescript
 * const strand = await get_strand({
 *   strand_id: 'mock_strand_1',
 * });
 *
 * if (strand) {
 *   console.log(strand.title); // 'AI Research Notes'
 *   console.log(strand.tags); // ['ai', 'research', 'ml']
 * } else {
 *   console.log('Strand not found');
 * }
 * ```
 */
