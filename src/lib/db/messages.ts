import "server-only";
import { ID, Query, Permission, Role } from "node-appwrite";
import { createAdminClient } from "@/lib/appwrite/server";
import { appwriteConfig } from "@/lib/appwrite/config";

export type MessageDoc = {
  $id: string;
  $createdAt: string;
  chatId: string;
  userId: string;
  role: "USER" | "ASSISTANT" | "SYSTEM";
  content: string;
  model: string | null;
  editedAt: string | null;
};

const HISTORY_LIMIT = 24;

export async function listMessages(chatId: string): Promise<MessageDoc[]> {
  const { databases } = createAdminClient();
  const result = await databases.listDocuments(
    appwriteConfig.databaseId,
    appwriteConfig.collections.messages,
    [Query.equal("chatId", chatId), Query.orderAsc("$createdAt"), Query.limit(500)]
  );
  return result.documents as unknown as MessageDoc[];
}

export async function listRecentMessages(chatId: string): Promise<MessageDoc[]> {
  const { databases } = createAdminClient();
  const result = await databases.listDocuments(
    appwriteConfig.databaseId,
    appwriteConfig.collections.messages,
    [Query.equal("chatId", chatId), Query.orderDesc("$createdAt"), Query.limit(HISTORY_LIMIT)]
  );
  return (result.documents as unknown as MessageDoc[]).reverse();
}

export async function createMessage(params: {
  chatId: string;
  userId: string;
  role: "USER" | "ASSISTANT" | "SYSTEM";
  content: string;
  model?: string;
}): Promise<MessageDoc> {
  const { databases } = createAdminClient();
  const doc = await databases.createDocument(
    appwriteConfig.databaseId,
    appwriteConfig.collections.messages,
    ID.unique(),
    {
      chatId: params.chatId,
      userId: params.userId,
      role: params.role,
      content: params.content,
      model: params.model ?? null,
      editedAt: null,
    },
    [
      Permission.read(Role.user(params.userId)),
      Permission.update(Role.user(params.userId)),
      Permission.delete(Role.user(params.userId)),
    ]
  );
  return doc as unknown as MessageDoc;
}

export async function getOwnedMessage(userId: string, messageId: string): Promise<MessageDoc | null> {
  const { databases } = createAdminClient();
  try {
    const doc = await databases.getDocument(
      appwriteConfig.databaseId,
      appwriteConfig.collections.messages,
      messageId
    );
    if (doc.userId !== userId) return null;
    return doc as unknown as MessageDoc;
  } catch {
    return null;
  }
}

export async function editMessageAndTruncate(message: MessageDoc, newContent: string): Promise<MessageDoc> {
  const { databases } = createAdminClient();

  const updated = await databases.updateDocument(
    appwriteConfig.databaseId,
    appwriteConfig.collections.messages,
    message.$id,
    { content: newContent, editedAt: new Date().toISOString() }
  );

  const later = await databases.listDocuments(
    appwriteConfig.databaseId,
    appwriteConfig.collections.messages,
    [Query.equal("chatId", message.chatId), Query.greaterThan("$createdAt", message.$createdAt), Query.limit(500)]
  );

  await Promise.all(
    later.documents.map((m) =>
      databases.deleteDocument(appwriteConfig.databaseId, appwriteConfig.collections.messages, m.$id)
    )
  );

  return updated as unknown as MessageDoc;
}

export async function deleteMessage(messageId: string): Promise<void> {
  const { databases } = createAdminClient();
  await databases.deleteDocument(appwriteConfig.databaseId, appwriteConfig.collections.messages, messageId);
}
