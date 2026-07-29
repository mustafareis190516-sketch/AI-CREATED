import "server-only";
import { ID, Permission, Role, Query } from "node-appwrite";
import { createAdminClient } from "@/lib/appwrite/server";
import { appwriteConfig } from "@/lib/appwrite/config";

export type PlanType = "FREE" | "PRO" | "BUSINESS";

export type SubscriptionDoc = {
  $id: string;
  userId: string;
  plan: PlanType;
  status: string;
  paddleSubscriptionId: string | null;
  paddleCustomerId: string | null;
  paddlePriceId: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
};

/** Creates a FREE subscription document for a new user if one doesn't already exist. */
export async function ensureSubscription(userId: string): Promise<SubscriptionDoc> {
  const { databases } = createAdminClient();

  const existing = await databases.listDocuments(
    appwriteConfig.databaseId,
    appwriteConfig.collections.subscriptions,
    [Query.equal("userId", userId), Query.limit(1)]
  );

  if (existing.documents.length > 0) {
    return existing.documents[0] as unknown as SubscriptionDoc;
  }

  const doc = await databases.createDocument(
    appwriteConfig.databaseId,
    appwriteConfig.collections.subscriptions,
    ID.unique(),
    {
      userId,
      plan: "FREE",
      status: "ACTIVE",
      cancelAtPeriodEnd: false,
    },
    [Permission.read(Role.user(userId)), Permission.update(Role.user(userId))]
  );

  return doc as unknown as SubscriptionDoc;
}

export async function getSubscription(userId: string): Promise<SubscriptionDoc | null> {
  const { databases } = createAdminClient();
  const result = await databases.listDocuments(
    appwriteConfig.databaseId,
    appwriteConfig.collections.subscriptions,
    [Query.equal("userId", userId), Query.limit(1)]
  );
  return (result.documents[0] as unknown as SubscriptionDoc) ?? null;
}
