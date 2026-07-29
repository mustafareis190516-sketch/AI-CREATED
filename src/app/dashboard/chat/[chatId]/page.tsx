import { redirect, notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/appwrite/server";
import { getOwnedChat } from "@/lib/db/chats";
import { listMessages } from "@/lib/db/messages";
import { ChatWindow } from "@/components/chat/chat-window";
import type { ChatMessage } from "@/lib/types";

export default async function ChatPage({
  params,
}: {
  params: Promise<{ chatId: string }>;
}) {
  const { chatId } = await params;
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const chat = await getOwnedChat(user.$id, chatId);
  if (!chat) {
    notFound();
  }

  const docs = await listMessages(chatId);
  const messages: ChatMessage[] = docs.map((m) => ({
    id: m.$id,
    chatId: m.chatId,
    role: m.role,
    content: m.content,
    model: m.model,
    editedAt: m.editedAt,
    createdAt: m.$createdAt,
  }));

  return <ChatWindow chatId={chat.$id} initialMessages={messages} />;
}
