import { z } from "zod";
import { openclawClient } from "../utils/openclaw_client";

/**
 * Input schema for list_available_chats tool
 */
export const ListAvailableChatsInputSchema = z.object({
  platform: z.enum([
    "whatsapp",
    "telegram",
    "slack",
    "discord",
    "imessage",
    "signal",
    "email",
  ]),
  include_metadata: z.boolean().default(true),
  limit: z.number().int().min(1).max(1000).default(100),
});

export type ListAvailableChatsInput = z.infer<
  typeof ListAvailableChatsInputSchema
>;

/**
 * Output schema for list_available_chats tool
 */
export const ListAvailableChatsOutputSchema = z.object({
  chats: z.array(
    z.object({
      chat_id: z.string(),
      chat_name: z.string(),
      chat_type: z.enum(["direct", "group", "channel"]),
      last_message_at: z.string().datetime().optional(),
      message_count: z.number().int().min(0).optional(),
      unread_count: z.number().int().min(0).optional(),
      metadata: z.record(z.any()).optional(),
    }),
  ),
  platform: z.string(),
  total_chats: z.number().int().min(0),
});

export type ListAvailableChatsOutput = z.infer<
  typeof ListAvailableChatsOutputSchema
>;

/**
 * Discover available chats/channels that the user has access to.
 *
 * This tool queries OpenClaw's chat integrations to list available
 * chats for a given platform.
 */
export async function list_available_chats(
  input: ListAvailableChatsInput,
): Promise<ListAvailableChatsOutput> {
  // Validate input
  const validated = ListAvailableChatsInputSchema.parse(input);

  console.log(`🔍 Listing available chats for platform: ${validated.platform}`);

  // Fetch chats from OpenClaw chat integration
  const chats = await openclawClient.chat_list_chats({
    platform: validated.platform,
  });

  console.log(`✅ Found ${chats.length} chats for ${validated.platform}`);

  // Transform to output format
  const transformedChats = chats.slice(0, validated.limit).map((chat) => ({
    chat_id: chat.id || `chat_${Math.random().toString(36).substr(2, 9)}`,
    chat_name: chat.title || "Unnamed Chat",
    chat_type: determineChatType(chat),
    last_message_at: chat.last_message_at,
    message_count: chat.message_count,
    unread_count: chat.unread_count,
    metadata: validated.include_metadata
      ? {
          source: "openclaw_chat_integration",
          raw_data: chat,
        }
      : undefined,
  }));

  return {
    chats: transformedChats,
    platform: validated.platform,
    total_chats: transformedChats.length,
  };
}

/**
 * Determine chat type based on available data
 */
function determineChatType(chat: any): "direct" | "group" | "channel" {
  if (chat.type) {
    if (["direct", "private", "dm"].includes(chat.type.toLowerCase())) {
      return "direct";
    } else if (["channel", "broadcast"].includes(chat.type.toLowerCase())) {
      return "channel";
    } else {
      return "group";
    }
  }

  // Guess based on name or other properties
  if (chat.title?.toLowerCase().includes("channel")) {
    return "channel";
  } else if (chat.participant_count && chat.participant_count <= 2) {
    return "direct";
  } else {
    return "group";
  }
}

/**
 * Example usage:
 *
 * ```typescript
 * const result = await list_available_chats({
 *   platform: 'whatsapp',
 *   include_metadata: true,
 *   limit: 50,
 * });
 *
 * console.log(result.total_chats); // Number of available chats
 * result.chats.forEach(chat => {
 *   console.log(`${chat.chat_name} (${chat.chat_type}): ${chat.message_count || 0} messages`);
 * });
 * ```
 */
