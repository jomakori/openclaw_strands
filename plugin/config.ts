import { z } from "zod";
import * as dotenv from "dotenv";

dotenv.config();

/**
 * Configuration schema for the Strands plugin
 */
const ConfigSchema = z.object({
  // API Server
  api_host: z.string().default("127.0.0.1"),
  api_port: z.number().default(8765),
  ui_dir: z.string().default("../ui/dist"),

  // OpenClaw integration
  openclaw_api_url: z.string().default("http://localhost:8080"),
  openclaw_api_key: z.string().optional(),

  // Features
  enable_ui_server: z.boolean().default(true),
  enable_chat_import: z.boolean().default(true),

  // Performance
  max_tags_rendered: z.number().default(500),
  tag_stats_cache_ttl: z.number().default(300), // 5 minutes

  // Strand enrichment
  enrichment_batch_size: z.number().default(10),
  enrichment_max_retries: z.number().default(3),

  // Chat import
  chat_import_batch_size: z.number().default(50),
  chat_import_max_messages: z.number().default(1000),
});

export type Config = z.infer<typeof ConfigSchema>;

/**
 * Load and validate configuration from environment variables
 */
export const config: Config = ConfigSchema.parse({
  api_host: process.env.STRANDS_API_HOST,
  api_port: process.env.STRANDS_API_PORT
    ? parseInt(process.env.STRANDS_API_PORT)
    : undefined,
  ui_dir: process.env.STRANDS_UI_DIR,
  openclaw_api_url: process.env.OPENCLAW_API_URL,
  openclaw_api_key: process.env.OPENCLAW_API_KEY,
  enable_ui_server: process.env.STRANDS_ENABLE_UI_SERVER
    ? process.env.STRANDS_ENABLE_UI_SERVER === "true"
    : undefined,
  enable_chat_import: process.env.STRANDS_ENABLE_CHAT_IMPORT
    ? process.env.STRANDS_ENABLE_CHAT_IMPORT === "true"
    : undefined,
  max_tags_rendered: process.env.STRANDS_MAX_TAGS_RENDERED
    ? parseInt(process.env.STRANDS_MAX_TAGS_RENDERED)
    : undefined,
  tag_stats_cache_ttl: process.env.STRANDS_TAG_STATS_CACHE_TTL
    ? parseInt(process.env.STRANDS_TAG_STATS_CACHE_TTL)
    : undefined,
  enrichment_batch_size: process.env.STRANDS_ENRICHMENT_BATCH_SIZE
    ? parseInt(process.env.STRANDS_ENRICHMENT_BATCH_SIZE)
    : undefined,
  enrichment_max_retries: process.env.STRANDS_ENRICHMENT_MAX_RETRIES
    ? parseInt(process.env.STRANDS_ENRICHMENT_MAX_RETRIES)
    : undefined,
  chat_import_batch_size: process.env.STRANDS_CHAT_IMPORT_BATCH_SIZE
    ? parseInt(process.env.STRANDS_CHAT_IMPORT_BATCH_SIZE)
    : undefined,
  chat_import_max_messages: process.env.STRANDS_CHAT_IMPORT_MAX_MESSAGES
    ? parseInt(process.env.STRANDS_CHAT_IMPORT_MAX_MESSAGES)
    : undefined,
});

/**
 * Helper function to get configuration value with fallback
 */
export function getConfig<K extends keyof Config>(key: K): Config[K] {
  return config[key];
}

/**
 * Validate configuration and log warnings for missing required settings
 */
export function validateConfig(): void {
  console.log("🔧 Strands plugin configuration:");
  console.log(`   API Server: ${config.api_host}:${config.api_port}`);
  console.log(`   UI Directory: ${config.ui_dir}`);
  console.log(`   OpenClaw API: ${config.openclaw_api_url}`);
  console.log(`   UI Server Enabled: ${config.enable_ui_server}`);
  console.log(`   Chat Import Enabled: ${config.enable_chat_import}`);
  console.log(`   Max Tags Rendered: ${config.max_tags_rendered}`);

  if (!config.openclaw_api_key) {
    console.warn("⚠️  OPENCLAW_API_KEY not set. Some features may not work.");
  }
}
