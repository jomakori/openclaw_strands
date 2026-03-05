import { z } from "zod";

/**
 * @typedef {object} ChatMessage
 * @property {string} role - Role of the message sender (e.g., 'user', 'assistant').
 * @property {string} content - The content of the message.
 * @property {number} timestamp - Unix timestamp of when the message was sent.
 */
export const ChatMessageSchema = z.object({
  role: z.enum(["user", "assistant", "system"]),
  content: z.string().min(1),
  timestamp: z.number().int().min(0),
});

export type ChatMessage = z.infer<typeof ChatMessageSchema>;

/**
 * @typedef {object} OpenClawChat
 * @property {string} id - Unique identifier for the chat.
 * @property {string} title - A title for the chat.
 * @property {string} provider - The source of the chat (e.g., 'slack', 'discord').
 * @property {string} created_at - ISO 8601 timestamp of when the chat was created.
 * @property {string} updated_at - ISO 8601 timestamp of when the chat was last updated.
 */
export const OpenClawChatSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1),
  provider: z.string().min(1),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
});

export type OpenClawChat = z.infer<typeof OpenClawChatSchema>;

export const ListAvailableChatsResponseSchema = z.array(OpenClawChatSchema);
export type ListAvailableChatsResponse = z.infer<
  typeof ListAvailableChatsResponseSchema
>;

export const ImportChatRequestSchema = z.object({
  chat_id: z.string().uuid(),
});

export type ImportChatRequest = z.infer<typeof ImportChatRequestSchema>;

export const ImportChatResponseSchema = z.object({
  import_id: z.string().uuid(),
  status: z.enum(["pending", "in_progress", "completed", "failed"]),
});

export type ImportChatResponse = z.infer<typeof ImportChatResponseSchema>;

export const GetImportStatusResponseSchema = z.object({
  import_id: z.string().uuid(),
  status: z.enum(["pending", "in_progress", "completed", "failed"]),
  progress: z.number().int().min(0).max(100).optional(),
  message: z.string().optional(),
});

export type GetImportStatusResponse = z.infer<
  typeof GetImportStatusResponseSchema
>;

export const RevokeChatConsentRequestSchema = z.object({
  chat_id: z.string().uuid(),
});

export type RevokeChatConsentRequest = z.infer<
  typeof RevokeChatConsentRequestSchema
>;

export const RevokeChatConsentResponseSchema = z.object({
  success: z.boolean(),
  message: z.string().optional(),
});

export type RevokeChatConsentResponse = z.infer<
  typeof RevokeChatConsentResponseSchema
>;
