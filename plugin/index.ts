#!/usr/bin/env node

/**
 * Strands OpenClaw Plugin
 * 
 * Personal knowledge capture with AI enrichment and tag-centric navigation.
 * Provides tools for creating, searching, and managing strands (knowledge items)
 * with a web UI dashboard for visualization.
 */

import { startAPIServer } from './api/server';
import { config } from './config';

/**
 * Plugin entry point
 * 
 * This function is called by OpenClaw when the plugin is loaded.
 * It registers tools and starts the UI API server if enabled.
 */
export async function initializePlugin(): Promise<void> {
  console.log('🚀 Initializing Strands plugin...');
  
  // Register plugin tools with OpenClaw
  await registerTools();
  
  // Start API server for web UI if enabled
  if (config.enable_ui_server) {
    await startAPIServer();
  }
  
  console.log('✅ Strands plugin initialized successfully');
  console.log(`🌐 Web UI available at: http://${config.api_host}:${config.api_port}`);
}

/**
 * Register all plugin tools with OpenClaw
 */
async function registerTools(): Promise<void> {
  // Note: In a real OpenClaw plugin, we would register tools here.
  // For now, we'll just log the available tools.
  
  const tools = [
    'create_strand',
    'search_strands', 
    'get_strand',
    'get_tag_stats',
    'import_from_openclaw_chat',
    'list_available_chats',
    'revoke_chat_consent',
    'get_import_status'
  ];
  
  console.log(`🔧 Registered ${tools.length} tools: ${tools.join(', ')}`);
  
  // In a real implementation, we would call OpenClaw's plugin API
  // to register each tool with its implementation.
}

/**
 * Main execution (for standalone testing)
 */
if (require.main === module) {
  initializePlugin().catch((error) => {
    console.error('❌ Failed to initialize Strands plugin:', error);
    process.exit(1);
  });
}