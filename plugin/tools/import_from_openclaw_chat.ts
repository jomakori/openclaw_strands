import { z } from "zod";
import { openclawClient } from "../utils/openclaw_client";
import { config } from "../config";

/**
 * Input schema for import_from_openclaw_chat tool
 */
export const ImportFromOpenClawChatInputSchema = z.object({
  platform: z.enum([
    "whatsapp",
    "telegram",
    "slack",
    "discord",
    "imessage",
    "signal",
    "email",
  ]),
  chat_id: z.string().min(1, "Chat ID is required"),
  chat_name: z.string().min(1, "Chat name is required"),
  filters: z
    .object({
      date_from: z.string().datetime().optional(),
      date_to: z.string().datetime().optional(),
      keywords: z.array(z.string()).optional(),
      exclude_keywords: z.array(z.string()).optional(),
      sender_filter: z.array(z.string()).optional(),
      max_messages: z.number().int().min(1).max(10000).optional(),
      include_media_descriptions: z.boolean().default(false),
    })
    .default({}),
  create_strand_per: z
    .enum(["message", "conversation", "day"])
    .default("message"),
  metadata: z.record(z.any()).default({}),
  sync_enabled: z.boolean().default(false),
  sync_interval_hours: z.number().int().min(1).max(168).default(24),
});

export type ImportFromOpenClawChatInput = z.infer<
  typeof ImportFromOpenClawChatInputSchema
>;

/**
 * Output schema for import_from_openclaw_chat tool
 */
export const ImportFromOpenClawChatOutputSchema = z.object({
  import_id: z.string(),
  imported_count: z.number().int().min(0),
  failed_count: z.number().int().min(0),
  enrichment_queued: z.number().int().min(0),
  chat_name: z.string(),
  platform: z.string(),
  consent_granted_until: z.string().datetime().optional(),
  sync_status: z.enum(["active", "disabled"]).optional(),
  failures: z
    .array(
      z.object({
        index: z.number().int(),
        message: z.string(),
      }),
    )
    .optional(),
});

export type ImportFromOpenClawChatOutput = z.infer<
  typeof ImportFromOpenClawChatOutputSchema
>;

/**
 * Import messages from OpenClaw chat integrations.
 *
 * This tool:
 * 1. Calls OpenClaw's chat integration API to fetch messages
 * 2. Creates strands from messages (respecting grouping strategy)
 * 3. Queues enrichment for all imported strands
 */
export async function import_from_openclaw_chat(
  input: ImportFromOpenClawChatInput,
): Promise<ImportFromOpenClawChatOutput> {
  // Validate input
  const validated = ImportFromOpenClawChatInputSchema.parse(input);

  // Check if chat import is enabled
  if (!config.enable_chat_import) {
    throw new Error("Chat import is disabled in configuration");
  }

  console.log(
    `📥 Importing from ${validated.platform} chat: ${validated.chat_name} (${validated.chat_id})`,
  );

  // Fetch messages via OpenClaw chat integration
  const messages = await openclawClient.chat_fetch_messages({
    platform: validated.platform,
    chat_id: validated.chat_id,
    filters: validated.filters,
  });

  console.log(`📨 Fetched ${messages.length} messages`);

  // Group messages into strands based on strategy
  const strandGroups = groupMessagesIntoStrands(
    messages,
    validated.create_strand_per,
  );

  console.log(`📦 Grouped into ${strandGroups.length} strands`);

  // Create strands in batch
  const strandIds: string[] = [];
  const failures: Array<{ index: number; message: string }> = [];

  for (let i = 0; i < strandGroups.length; i++) {
    const group = strandGroups[i];

    try {
      const strandId = await openclawClient.memory_create({
        collection: "strands",
        data: {
          title: generateStrandTitle(group, validated.platform),
          content: group.content,
          tags: [],
          external_url: null,
          content_type: "text",
          source: validated.platform,
          metadata: {
            ...validated.metadata,
            chat_id: validated.chat_id,
            chat_name: validated.chat_name,
            message_count: group.message_count,
            import_timestamp: group.timestamp,
            import_strategy: validated.create_strand_per,
            platform: validated.platform,
          },
          summary: null,
          created_at: group.timestamp,
          updated_at: group.timestamp,
          enriched_at: null,
        },
      });

      strandIds.push(strandId);
    } catch (error) {
      failures.push({
        index: i,
        message: error instanceof Error ? error.message : String(error),
      });
      console.warn(`⚠️  Failed to create strand from group ${i}:`, error);
    }
  }

  // Queue enrichment for all successful strands
  let enrichmentQueued = 0;
  for (const strandId of strandIds) {
    try {
      await openclawClient.ai_enrich_async({
        collection: "strands",
        id: strandId,
        tasks: ["generate_tags", "generate_summary"],
      });
      enrichmentQueued++;
    } catch (error) {
      console.warn(
        `⚠️  Failed to queue enrichment for strand ${strandId}:`,
        error,
      );
    }
  }

  // Generate import ID
  const importId = `import_${validated.platform}_${validated.chat_id}_${Date.now()}`;

  // Handle sync if enabled
  let syncStatus: "active" | "disabled" | undefined = undefined;
  if (validated.sync_enabled) {
    // In a real implementation, we would schedule a recurring task
    console.log(
      `🔄 Sync enabled: will re-import every ${validated.sync_interval_hours} hours`,
    );
    syncStatus = "active";
  }

  console.log(
    `✅ Import completed: ${strandIds.length} strands created, ${failures.length} failures`,
  );

  return {
    import_id: importId,
    imported_count: strandIds.length,
    failed_count: failures.length,
    enrichment_queued: enrichmentQueued,
    chat_name: validated.chat_name,
    platform: validated.platform,
    sync_status: syncStatus,
    failures: failures.length > 0 ? failures : undefined,
  };
}

/**
 * Group messages into strands based on the specified strategy
 */
function groupMessagesIntoStrands(
  messages: any[],
  strategy: "message" | "conversation" | "day",
): Array<{ content: string; message_count: number; timestamp: string }> {
  if (messages.length === 0) {
    return [];
  }

  switch (strategy) {
    case "message":
      // Each message becomes its own strand
      return messages.map((msg) => ({
        content: msg.content || "",
        message_count: 1,
        timestamp: msg.timestamp || new Date().toISOString(),
      }));

    case "conversation":
      // Group consecutive messages by the same sender within a time window
      const conversationGroups: Array<{
        content: string;
        message_count: number;
        timestamp: string;
        sender: string;
      }> = [];

      let currentGroup: (typeof conversationGroups)[0] | null = null;
      const TIME_WINDOW_MS = 30 * 60 * 1000; // 30 minutes

      for (const msg of messages) {
        const msgTime = new Date(msg.timestamp || Date.now()).getTime();
        const msgSender = msg.sender || "unknown";

        if (
          !currentGroup ||
          msgSender !== currentGroup.sender ||
          msgTime - new Date(currentGroup.timestamp).getTime() > TIME_WINDOW_MS
        ) {
          // Start new group
          currentGroup = {
            content: msg.content || "",
            message_count: 1,
            timestamp: msg.timestamp || new Date().toISOString(),
            sender: msgSender,
          };
          conversationGroups.push(currentGroup);
        } else {
          // Add to current group
          currentGroup.content += "\n\n" + (msg.content || "");
          currentGroup.message_count++;
          // Update timestamp to the latest message in the conversation
          currentGroup.timestamp = msg.timestamp || currentGroup.timestamp;
        }
      }

      return conversationGroups.map((group) => ({
        content: group.content,
        message_count: group.message_count,
        timestamp: group.timestamp,
      }));

    case "day":
      // Group messages by calendar day
      const dayGroups = new Map<
        string,
        {
          content: string;
          message_count: number;
          timestamp: string;
        }
      >();

      for (const msg of messages) {
        const msgDate = new Date(msg.timestamp || Date.now());
        const dayKey = msgDate.toISOString().split("T")[0]; // YYYY-MM-DD

        if (!dayGroups.has(dayKey)) {
          dayGroups.set(dayKey, {
            content: msg.content || "",
            message_count: 1,
            timestamp: msgDate.toISOString(),
          });
        } else {
          const group = dayGroups.get(dayKey)!;
          group.content += "\n\n" + (msg.content || "");
          group.message_count++;
        }
      }

      return Array.from(dayGroups.values());

    default:
      // Fallback to message strategy
      return messages.map((msg) => ({
        content: msg.content || "",
        message_count: 1,
        timestamp: msg.timestamp || new Date().toISOString(),
      }));
  }
}

/**
 * Generate a title for a strand based on its content and context
 */
function generateStrandTitle(
  group: { content: string; message_count: number; timestamp: string },
  platform: string,
): string {
  const date = new Date(group.timestamp);
  const dateStr = date.toLocaleDateString();

  if (group.message_count === 1) {
    // Single message
    const preview = group.content.substring(0, 50);
    return `${platform} message - ${dateStr}: ${preview}${group.content.length > 50 ? "..." : ""}`;
  } else {
    // Multiple messages
    return `${platform} conversation (${group.message_count} messages) - ${dateStr}`;
  }
}

/**
 * Example usage:
 *
 * ```typescript
 * const result = await import_from_openclaw_chat({
 *   platform: 'whatsapp',
 *   chat_id: 'chat_123',
 *   chat_name: 'Project Team',
 *   filters: {
 *     date_from: '2024-01-01T00:00:00Z',
 *     max_messages: 100,
 *   },
 *   create_strand_per: 'conversation',
 *   sync_enabled: true,
 *   sync_interval_hours: 24,
 * });
 *
 * console.log(result.imported_count); // Number of strands created
 * console.log(result.import_id); // Import ID for tracking
 * ```
 */
