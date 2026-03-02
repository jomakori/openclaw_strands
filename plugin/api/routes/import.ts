/**
 * Import API Routes
 * 
 * REST API endpoints for chat import operations.
 */

import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { import_from_openclaw_chat, ImportFromOpenClawChatInputSchema } from '../../tools/import_from_openclaw_chat';
import { list_available_chats, ListAvailableChatsInputSchema } from '../../tools/list_available_chats';
import { revoke_chat_consent, RevokeChatConsentInputSchema } from '../../tools/revoke_chat_consent';
import { get_import_status, GetImportStatusInputSchema } from '../../tools/get_import_status';

const router = Router();

// Validation schemas for API requests
const ImportChatAPISchema = ImportFromOpenClawChatInputSchema.omit({}).partial({
  filters: true,
  metadata: true,
  sync_enabled: true,
  sync_interval_hours: true,
});

const ListChatsAPISchema = ListAvailableChatsInputSchema.omit({}).partial({
  include_metadata: true,
  limit: true,
});

const RevokeConsentAPISchema = RevokeChatConsentInputSchema.omit({}).partial({
  remove_imported_data: true,
});

const GetImportStatusAPISchema = GetImportStatusInputSchema;

/**
 * POST /api/import/chat/native
 * Import messages from OpenClaw chat integration
 */
router.post('/chat/native', async (req: Request, res: Response) => {
  try {
    // Validate request body
    const validated = ImportChatAPISchema.parse(req.body);
    
    // Call the tool
    const result = await import_from_openclaw_chat(validated);
    
    res.status(202).json({
      success: true,
      data: result,
      message: 'Chat import started',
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
      console.error('Error importing chat:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to import chat',
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }
});

/**
 * GET /api/import/chat/available
 * List available chats for a platform
 */
router.get('/chat/available', async (req: Request, res: Response) => {
  try {
    // Parse query parameters
    const queryParams = {
      platform: req.query.platform as 'whatsapp' | 'telegram' | 'slack' | 'discord' | 'imessage' | 'signal' | 'email',
      include_metadata: req.query.include_metadata 
        ? req.query.include_metadata === 'true'
        : undefined,
      limit: req.query.limit ? parseInt(req.query.limit as string) : undefined,
    };
    
    // Validate query parameters
    const validated = ListChatsAPISchema.parse(queryParams);
    
    // Call the tool
    const result = await list_available_chats(validated);
    
    res.json({
      success: true,
      data: result,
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
      console.error('Error listing available chats:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to list available chats',
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }
});

/**
 * POST /api/import/chat/revoke
 * Revoke consent for a chat
 */
router.post('/chat/revoke', async (req: Request, res: Response) => {
  try {
    // Validate request body
    const validated = RevokeConsentAPISchema.parse(req.body);
    
    // Call the tool
    const result = await revoke_chat_consent(validated);
    
    res.json({
      success: true,
      data: result,
      message: 'Chat consent revoked',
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
      console.error('Error revoking chat consent:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to revoke chat consent',
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }
});

/**
 * GET /api/import/status/:import_id
 * Get import status
 */
router.get('/status/:import_id', async (req: Request, res: Response) => {
  try {
    const { import_id } = req.params;
    
    if (!import_id) {
      res.status(400).json({
        success: false,
        error: 'Import ID is required',
      });
      return;
    }
    
    // Validate input
    const validated = GetImportStatusAPISchema.parse({ import_id });
    
    // Call the tool
    const result = await get_import_status(validated);
    
    res.json({
      success: true,
      data: result,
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
      console.error('Error getting import status:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get import status',
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }
});

/**
 * GET /api/import/active
 * Get active imports
 */
router.get('/active', async (req: Request, res: Response) => {
  try {
    // In a real implementation, we would query active imports from a database
    // For now, return mock data
    const mockActiveImports = [
      {
        import_id: 'import_whatsapp_chat_123_1740955500000',
        platform: 'whatsapp',
        chat_name: 'Project Team',
        status: 'in_progress',
        progress: 65,
        started_at: new Date(Date.now() - 300000).toISOString(), // 5 minutes ago
        imported_count: 13,
        total_items: 20,
      },
      {
        import_id: 'import_slack_channel_456_1740955200000',
        platform: 'slack',
        chat_name: 'General',
        status: 'completed',
        progress: 100,
        started_at: new Date(Date.now() - 600000).toISOString(), // 10 minutes ago
        completed_at: new Date(Date.now() - 120000).toISOString(), // 2 minutes ago
        imported_count: 42,
        total_items: 42,
      },
    ];
    
    res.json({
      success: true,
      data: {
        imports: mockActiveImports,
        total_active: mockActiveImports.filter(i => i.status === 'in_progress').length,
        total_completed: mockActiveImports.filter(i => i.status === 'completed').length,
      },
    });
    
  } catch (error) {
    console.error('Error getting active imports:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get active imports',
      message: error instanceof Error ? error.message : String(error),
    });
  }
});

export default router;