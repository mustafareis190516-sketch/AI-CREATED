export type MessageRole = "USER" | "ASSISTANT" | "SYSTEM";

export type ChatMessage = {
  id: string;
  chatId: string;
  role: MessageRole;
  content: string;
  model: string | null;
  editedAt: string | null;
  createdAt: string;
};

export type ChatSummary = {
  id: string;
  title: string;
  pinned: boolean;
  updatedAt: string;
  createdAt: string;
};

export type ChatWithMessages = ChatSummary & {
  messages: ChatMessage[];
};
