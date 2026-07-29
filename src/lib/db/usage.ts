import "server-only";
import { ID, Query, Permission, Role } from "node-appwrite";
import { createAdminClient } from "@/lib/appwrite/server";
import { appwriteConfig } from "@/lib/appwrite/config";
import { getSubscription } from "@/lib/db/subscriptions";
import { PLAN_LIMITS } from "@/lib/plans";
import type { PlanType } from "@/lib/db/subscriptions";

function todayKey(): string {
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD
}

export type UsageStatus = {
  plan: PlanType;
  used: number;
  limit: number;
  remaining: number;
  canSend: boolean;
};

export async function getUsageStatus(userId: string): Promise<UsageStatus> {
  const subscription = await getSubscription(userId);
  const plan = subscription?.plan ?? "FREE";
  const limit = PLAN_LIMITS[plan];

  const { databases } = createAdminClient();
  const result = await databases.listDocuments(
    appwriteConfig.databaseId,
    appwriteConfig.collections.usage,
    [Query.equal("userId", userId), Query.equal("date", todayKey()), Query.limit(1)]
  );

  const used = result.documents[0]?.messageCount ?? 0;

  return {
    plan,
    used,
    limit,
    remaining: Math.max(limit - used, 0),
    canSend: used < limit,
  };
}

export async function incrementUsage(userId: string, tokenCount = 0): Promise<void> {
  const { databases } = createAdminClient();
  const date = todayKey();

  const result = await databases.listDocuments(
    appwriteConfig.databaseId,
    appwriteConfig.collections.usage,
    [Query.equal("userId", userId), Query.equal("date", date), Query.limit(1)]
  );

  if (result.documents[0]) {
    const doc = result.documents[0];
    await databases.updateDocument(
      appwriteConfig.databaseId,
      appwriteConfig.collections.usage,
      doc.$id,
      {
        messageCount: (doc.messageCount ?? 0) + 1,
        tokenCount: (doc.tokenCount ?? 0) + tokenCount,
      }
    );
  } else {
    await databases.createDocument(
      appwriteConfig.databaseId,
      appwriteConfig.collections.usage,
      ID.unique(),
      { userId, date, messageCount: 1, tokenCount },
      [Permission.read(Role.user(userId))]
    );
  }
}
