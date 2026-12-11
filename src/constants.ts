import path from "node:path";

export const ConversationSummariesDbFile = `C:/Users/${process.env.USERNAME}/.gemini/antigravity/conversation_summaries.db`;
export const ConversationsFolder = `C:/Users/${process.env.USERNAME}/.gemini/antigravity/conversations/`;
export const DataOutputFolder = path.join(import.meta.dirname, "..", "data/");
