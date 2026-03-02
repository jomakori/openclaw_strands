/**
 * Enrichment Service
 * 
 * Orchestrates AI enrichment for strands via OpenClaw AI services.
 * Handles tag generation, summarization, and other AI-powered enhancements.
 */

import { openclawClient } from '../utils/openclaw_client';
import { config } from '../config';

export interface EnrichmentTask {
  strand_id: string;
  tasks: EnrichmentTaskType[];
  priority?: 'low' | 'normal' | 'high';
  retry_count?: number;
}

export type EnrichmentTaskType = 'generate_tags' | 'generate_summary' | 'extract_entities' | 'classify_content';

export interface EnrichmentResult {
  strand_id: string;
  success: boolean;
  completed_tasks: EnrichmentTaskType[];
  errors?: string[];
  metadata?: Record<string, any>;
}

/**
 * Enrich a strand with AI-generated tags and summary.
 * 
 * This is the main enrichment function that orchestrates all AI tasks
 * for a given strand.
 */
export async function enrichStrand(strand_id: string): Promise<EnrichmentResult> {
  console.log(`🔮 Enriching strand: ${strand_id}`);
  
  try {
    // Fetch strand from OpenClaw memory
    const strand = await openclawClient.memory_get('strands', strand_id);
    
    if (!strand) {
      throw new Error(`Strand not found: ${strand_id}`);
    }
    
    const results: EnrichmentResult = {
      strand_id,
      success: false,
      completed_tasks: [],
    };
    
    // Generate tags
    const tags = await openclawClient.ai_generate_tags({
      content: strand.content || strand.title || '',
      content_type: strand.content_type || 'text',
      max_tags: 10,
    });
    
    // Generate summary
    const summary = await openclawClient.ai_generate_summary({
      content: strand.content || strand.title || '',
      max_length: 200,
    });
    
    // Update strand with enrichment results
    await openclawClient.memory_update('strands', strand_id, {
      tags,
      summary,
      enriched_at: new Date().toISOString(),
      metadata: {
        ...strand.metadata,
        enrichment_version: '1.0',
        enrichment_timestamp: new Date().toISOString(),
      },
    });
    
    results.success = true;
    results.completed_tasks = ['generate_tags', 'generate_summary'];
    results.metadata = {
      tags_generated: tags.length,
      summary_length: summary.length,
    };
    
    console.log(`✅ Enriched strand ${strand_id}: ${tags.length} tags, ${summary.length} chars summary`);
    
    return results;
    
  } catch (error) {
    console.error(`❌ Failed to enrich strand ${strand_id}:`, error);
    
    return {
      strand_id,
      success: false,
      completed_tasks: [],
      errors: [error instanceof Error ? error.message : String(error)],
    };
  }
}

/**
 * Batch enrich multiple strands
 */
export async function enrichStrandsBatch(
  strand_ids: string[],
  max_concurrent: number = config.enrichment_batch_size
): Promise<EnrichmentResult[]> {
  console.log(`🔮 Batch enriching ${strand_ids.length} strands (max concurrent: ${max_concurrent})`);
  
  const results: EnrichmentResult[] = [];
  
  // Process in batches to avoid overwhelming the AI service
  for (let i = 0; i < strand_ids.length; i += max_concurrent) {
    const batch = strand_ids.slice(i, i + max_concurrent);
    console.log(`   Processing batch ${Math.floor(i / max_concurrent) + 1}: ${batch.length} strands`);
    
    // Process batch concurrently
    const batchPromises = batch.map(strand_id => enrichStrand(strand_id));
    const batchResults = await Promise.all(batchPromises);
    
    results.push(...batchResults);
    
    // Brief pause between batches
    if (i + max_concurrent < strand_ids.length) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
  
  // Calculate statistics
  const successful = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;
  
  console.log(`✅ Batch enrichment complete: ${successful} successful, ${failed} failed`);
  
  return results;
}

/**
 * Queue enrichment for a strand (non-blocking)
 * 
 * This is a fire-and-forget function that schedules enrichment
 * without waiting for completion.
 */
export async function queueEnrichment(strand_id: string): Promise<void> {
  console.log(`📤 Queuing enrichment for strand: ${strand_id}`);
  
  // In a real implementation, this would add to a job queue
  // For now, we'll just start enrichment in the background
  enrichStrand(strand_id).catch(error => {
    console.error(`Background enrichment failed for ${strand_id}:`, error);
  });
}

/**
 * Process enrichment queue
 * 
 * This would be called by a background worker to process
 * pending enrichment tasks.
 */
export async function processEnrichmentQueue(): Promise<void> {
  console.log('🔄 Processing enrichment queue');
  
  // In a real implementation, this would:
  // 1. Fetch pending enrichment tasks from a queue
  // 2. Process them in batches
  // 3. Update task status
  
  // For mock implementation, just log
  console.log('   (Mock: No pending enrichment tasks found)');
}

/**
 * Get enrichment statistics
 */
export async function getEnrichmentStats(): Promise<{
  total_enriched: number;
  pending_tasks: number;
  average_processing_time_ms: number;
  error_rate: number;
}> {
  // In a real implementation, this would query metrics
  // For mock implementation, return example stats
  return {
    total_enriched: 42,
    pending_tasks: 0,
    average_processing_time_ms: 1250,
    error_rate: 0.05, // 5%
  };
}

/**
 * Example usage:
 * 
 * ```typescript
 * // Enrich a single strand
 * const result = await enrichStrand('strand_123');
 * if (result.success) {
 *   console.log(`Enriched with ${result.completed_tasks.length} tasks`);
 * }
 * 
 * // Batch enrich
 * const results = await enrichStrandsBatch(['strand_1', 'strand_2', 'strand_3']);
 * 
 * // Queue for background processing
 * await queueEnrichment('strand_456');
 * ```
 */