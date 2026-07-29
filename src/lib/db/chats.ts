import "server-only";
import { ID, Query, Permission, Role } from "node-appwrite";
import { createAdminClient } from "@/lib/appwrite/server";
import { appwriteConfig } from "@/lib/appwrite/config";

export type ChatDoc = {
  $id: string;
  $createdAt: string;
  $updatedAt: string;
  userId: string;
  title: string;
  pinned: boolean;
};

export async function listChats(userId: string): Promise<ChatDoc[]> {
  const { databases } = createAdminClient();
  const result = await databases.listDocuments(
    appwriteConfig.databaseId,
    appwriteConfig.collections.chats,
    [Query.equal("userId", userId), Query.orderDesc("$updatedAt"), Query.limit(100)]
  );
  return result.documents as unknown as ChatDoc[];
}

export async function getOwnedChat(userId: string, chatId: string): Promise<ChatDoc | null> {
  const { databases } = createAdminClient();
  try {
    const doc = await databases.getDocument(
      appwriteConfig.databaseId,
      appwriteConfig.collections.chats,
      chatId
    );
    if (doc.userId !== userId) return null;
    return doc as unknown as ChatDoc;
  } catch {
    return null;
  }
}

export async function createChat(userId: string, title: string): Promise<ChatDoc> {
  const { databases } = createAdminClient();
  const doc = await databases.createDocument(
    appwriteConfig.databaseId,
    appwriteConfig.collections.chats,
    ID.unique(),
    { userId, title, pinned: false },
    [
      Permission.read(Role.user(userId)),
      Permission.update(Role.user(userId)),
      Permission.delete(Role.user(userId)),
    ]
  );
  return doc as unknown as ChatDoc;
}

export async function updateChat(
  chatId: string,
  data: Partial<{ title: string; pinned: boolean }>
): Promise<ChatDoc> {
  const { databases } = createAdminClient();
  const doc = await databases.updateDocument(
    appwriteConfig.databaseId,
    appwriteConfig.collections.chats,
    chatId,
    data
  );
  return doc as unknown as ChatDoc;
}

export async function touchChat(chatId: string): Promise<void> {
  const { databases } = createAdminClient();
  await databases.updateDocument(
    appwriteConfig.databaseId,
    appwriteConfig.collections.chats,
    chatId,
    {}
  );
}

export async function deleteChat(chatId: string): Promise<void> {
  const { databases } = createAdminClient();
  const messages = await databases.listDocuments(
    appwriteConfig.databaseId,
    appwriteConfig.collections.messages,
    [Query.equal("chatId", chatId), Query.limit(500)]
  );
  await Promise.all(
    messages.documents.map((m) =>
      databases.deleteDocument(appwriteConfig.databaseId, appwriteConfig.collections.messages, m.$id)
    )
  );
  await databases.deleteDocument(appwriteConfig.databaseId, appwriteConfig.collections.chats, chatId);
}
