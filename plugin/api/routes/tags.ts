/**
 * Tags API Routes
 * 
 * REST API endpoints for tag operations and statistics.
 */

import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { get_tag_stats, GetTagStatsInputSchema } from '../../tools/get_tag_stats';

const router = Router();

// Validation schema for API requests
const GetTagsAPISchema = GetTagStatsInputSchema.omit({}).partial({
  limit: true,
  min_count: true,
  sort_by: true,
  sort_order: true,
  include_ai_generated: true,
});

/**
 * GET /api/tags
 * Get tag statistics
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    // Parse query parameters
    const queryParams = {
      limit: req.query.limit ? parseInt(req.query.limit as string) : undefined,
      min_count: req.query.min_count ? parseInt(req.query.min_count as string) : undefined,
      sort_by: req.query.sort_by as 'count' | 'tag' | 'last_used' | undefined,
      sort_order: req.query.sort_order as 'asc' | 'desc' | undefined,
      include_ai_generated: req.query.include_ai_generated 
        ? req.query.include_ai_generated === 'true'
        : undefined,
    };
    
    // Validate query parameters
    const validated = GetTagsAPISchema.parse(queryParams);
    
    // Call the tool
    const result = await get_tag_stats(validated);
    
    res.json({
      success: true,
      data: result,
      meta: {
        total_tags: result.total_tags,
        total_strands: result.total_strands,
        ai_generated_count: result.ai_generated_count,
      },
    });
    
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        success: false,
        error: 'Validation error',
        details: error.errors.map(err => ({
          path: err.path.join('.'),
          message: err.message,
        })),
      });
    } else {
      console.error('Error getting tag stats:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get tag statistics',
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }
});

/**
 * GET /api/tags/:tag/strands
 * Get strands for a specific tag
 */
router.get('/:tag/strands', async (req: Request, res: Response) => {
  try {
    const { tag } = req.params;
    
    if (!tag) {
      res.status(400).json({
        success: false,
        error: 'Tag is required',
      });
      return;
    }
    
    // Parse query parameters
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
    const cursor = req.query.cursor as string | undefined;
    
    // In a real implementation, we would have a tool to get strands by tag
    // For now, use search_strands with the tag filter
    const { search_strands } = await import('../../tools/search_strands');
    
    const result = await search_strands({
      query: '',
      tags: [tag],
      limit: Math.min(100, Math.max(1, limit)),
      cursor,
      sort_by: 'created_at',
      sort_order: 'desc',
    });
    
    res.json({
      success: true,
      data: {
        tag,
        strands: result.strands,
        total: result.total,
      },
      meta: {
        limit: result.limit,
        has_more: result.has_more,
        cursor: result.cursor,
      },
    });
    
  } catch (error) {
    console.error('Error getting strands for tag:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get strands for tag',
      message: error instanceof Error ? error.message : String(error),
    });
  }
});

/**
 * GET /api/tags/popular
 * Get popular tags (alias for /api/tags with default sorting)
 */
router.get('/popular', async (req: Request, res: Response) => {
  try {
    // Parse query parameters with defaults for popular tags
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
    const min_count = req.query.min_count ? parseInt(req.query.min_count as string) : 2;
    
    // Call the tool with popular defaults
    const result = await get_tag_stats({
      limit,
      min_count,
      sort_by: 'count',
      sort_order: 'desc',
      include_ai_generated: false, // Don't need AI stats for popular tags
    });
    
    res.json({
      success: true,
      data: {
        tags: result.tags,
        total_tags: result.total_tags,
        total_strands: result.total_strands,
      },
      meta: {
        limit,
        min_count,
      },
    });
    
  } catch (error) {
    console.error('Error getting popular tags:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get popular tags',
      message: error instanceof Error ? error.message : String(error),
    });
  }
});

/**
 * GET /api/tags/ai-generated
 * Get AI-generated tag statistics
 */
router.get('/ai-generated', async (req: Request, res: Response) => {
  try {
    // Parse query parameters
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 100;
    
    // Call the tool with AI focus
    const result = await get_tag_stats({
      limit,
      sort_by: 'count',
      sort_order: 'desc',
      include_ai_generated: true,
    });
    
    // Filter to show AI-generated stats
    const aiTags = result.tags.map(tag => ({
      tag: tag.tag,
      count: tag.count,
      ai_generated_count: tag.ai_generated_count || 0,
      ai_percentage: tag.ai_generated_count 
        ? Math.round((tag.ai_generated_count / tag.count) * 100)
        : 0,
    }));
    
    res.json({
      success: true,
      data: {
        tags: aiTags,
        total_tags: result.total_tags,
        total_strands: result.total_strands,
        ai_generated_count: result.ai_generated_count,
        ai_percentage: result.ai_generated_count 
          ? Math.round((result.ai_generated_count / result.total_strands) * 100)
          : 0,
      },
      meta: {
        limit,
      },
    });
    
  } catch (error) {
    console.error('Error getting AI-generated tags:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get AI-generated tag statistics',
      message: error instanceof Error ? error.message : String(error),
    });
  }
});

export default router;