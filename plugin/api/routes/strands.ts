/**
 * Strands API Routes
 *
 * REST API endpoints for strand operations.
 */

import { Router, Request, Response } from "express";
import { z } from "zod";
import {
  create_strand,
  CreateStrandInputSchema,
} from "../../tools/create_strand";
import {
  search_strands,
  SearchStrandsInputSchema,
} from "../../tools/search_strands";
import { get_strand } from "../../tools/get_strand";

const router = Router();

// Validation schemas for API requests
const CreateStrandAPISchema = CreateStrandInputSchema.extend({}).partial({
  tags: true,
  external_url: true,
  metadata: true,
});

const SearchStrandsAPISchema = SearchStrandsInputSchema.extend({}).partial({
  query: true,
  tags: true,
  limit: true,
  cursor: true,
  sort_by: true,
  sort_order: true,
  content_type: true,
  source: true,
});

/**
 * POST /api/strands
 * Create a new strand
 */
router.post("/", async (req: Request, res: Response) => {
  try {
    // Validate request body
    const validated = CreateStrandAPISchema.parse(req.body);

    // Provide defaults for optional fields
    const createStrandData = {
      ...validated,
      tags: validated.tags || [],
      external_url: validated.external_url || null,
      metadata: validated.metadata || {},
    };

    // Call the tool
    const result = await create_strand(createStrandData);

    res.status(201).json({
      success: true,
      data: result,
      message: "Strand created successfully",
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        success: false,
        error: "Validation error",
        details: error.errors.map((err) => ({
          path: err.path.join("."),
          message: err.message,
        })),
      });
    } else {
      console.error("Error creating strand:", error);
      res.status(500).json({
        success: false,
        error: "Failed to create strand",
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }
});

/**
 * GET /api/strands/search
 * Search strands with filters
 */
router.get("/search", async (req: Request, res: Response) => {
  try {
    // Parse query parameters
    const queryParams = {
      query: (req.query.query as string) || "",
      tags: req.query.tags
        ? (req.query.tags as string).split(",").filter(Boolean)
        : [],
      limit: req.query.limit ? parseInt(req.query.limit as string) : undefined,
      cursor: req.query.cursor as string | undefined,
      sort_by: req.query.sort_by as
        | "created_at"
        | "updated_at"
        | "relevance"
        | undefined,
      sort_order: req.query.sort_order as "asc" | "desc" | undefined,
      content_type: req.query.content_type as
        | "text"
        | "link"
        | "image"
        | "file"
        | undefined,
      source: req.query.source as
        | "manual"
        | "whatsapp"
        | "telegram"
        | "slack"
        | "import"
        | "api"
        | undefined,
    };

    // Validate query parameters
    const validated = SearchStrandsAPISchema.parse(queryParams);

    // Provide defaults for optional fields
    const searchData = {
      ...validated,
      tags: validated.tags || [],
      query: validated.query || "",
      limit: validated.limit || 20,
      sort_by: validated.sort_by || "created_at",
      sort_order: validated.sort_order || "desc",
    };

    // Call the tool
    const result = await search_strands(searchData);

    res.json({
      success: true,
      data: result,
      meta: {
        total: result.total,
        limit: result.limit,
        has_more: result.has_more,
        cursor: result.cursor,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        success: false,
        error: "Validation error",
        details: error.errors.map((err) => ({
          path: err.path.join("."),
          message: err.message,
        })),
      });
    } else {
      console.error("Error searching strands:", error);
      res.status(500).json({
        success: false,
        error: "Failed to search strands",
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }
});

/**
 * GET /api/strands/:id
 * Get a single strand by ID
 */
router.get("/:strand_id", async (req: Request, res: Response) => {
  try {
    const { strand_id } = req.params;

    if (!strand_id) {
      res.status(400).json({
        success: false,
        error: "Strand ID is required",
      });
      return;
    }

    // Call the tool
    const strand = await get_strand({ strand_id });

    if (!strand) {
      res.status(404).json({
        success: false,
        error: "Strand not found",
      });
      return;
    }

    res.json({
      success: true,
      data: strand,
    });
  } catch (error) {
    console.error("Error getting strand:", error);
    res.status(500).json({
      success: false,
      error: "Failed to get strand",
      message: error instanceof Error ? error.message : String(error),
    });
  }
});

/**
 * PATCH /api/strands/:id
 * Update a strand (partial update)
 */
router.patch("/:strand_id", async (req: Request, res: Response) => {
  try {
    const { strand_id } = req.params;

    // In a real implementation, we would have an update_strand tool
    // For now, return a mock response
    res.json({
      success: true,
      data: {
        strand_id,
        updated: true,
        message: "Strand updated (mock implementation)",
      },
    });
  } catch (error) {
    console.error("Error updating strand:", error);
    res.status(500).json({
      success: false,
      error: "Failed to update strand",
      message: error instanceof Error ? error.message : String(error),
    });
  }
});

/**
 * DELETE /api/strands/:id
 * Delete a strand
 */
router.delete("/:strand_id", async (req: Request, res: Response) => {
  try {
    const { strand_id } = req.params;

    // In a real implementation, we would have a delete_strand tool
    // For now, return a mock response
    res.json({
      success: true,
      data: {
        strand_id,
        deleted: true,
        message: "Strand deleted (mock implementation)",
      },
    });
  } catch (error) {
    console.error("Error deleting strand:", error);
    res.status(500).json({
      success: false,
      error: "Failed to delete strand",
      message: error instanceof Error ? error.message : String(error),
    });
  }
});

export default router;
