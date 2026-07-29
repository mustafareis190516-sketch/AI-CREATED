/**
 * Provisions the Appwrite database, collections, attributes, and indexes
 * this app needs. Safe to re-run — every step checks for existence first.
 *
 * Usage:  npm run db:setup
 * Requires .env.local with NEXT_PUBLIC_APPWRITE_* and APPWRITE_API_KEY set.
 */
import { config as loadEnv } from "dotenv";
loadEnv({ path: ".env.local" });

import { Client, Databases, IndexType } from "node-appwrite";

const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT ?? "https://cloud.appwrite.io/v1";
const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID;
const apiKey = process.env.APPWRITE_API_KEY;
const databaseId = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID ?? "main";

if (!projectId || !apiKey) {
  console.error(
    "Eksik ortam değişkeni: NEXT_PUBLIC_APPWRITE_PROJECT_ID ve APPWRITE_API_KEY .env.local içinde tanımlı olmalı."
  );
  process.exit(1);
}

const client = new Client().setEndpoint(endpoint).setProject(projectId).setKey(apiKey);
const databases = new Databases(client);

async function ensureDatabase() {
  try {
    await databases.get(databaseId);
    console.log(`✓ Database "${databaseId}" zaten var.`);
  } catch {
    await databases.create(databaseId, "AI Platform DB");
    console.log(`✓ Database "${databaseId}" oluşturuldu.`);
  }
}

async function ensureCollection(id: string, name: string) {
  try {
    await databases.getCollection(databaseId, id);
    console.log(`  ✓ Koleksiyon "${id}" zaten var.`);
    return false;
  } catch {
    await databases.createCollection(databaseId, id, name, undefined, true);
    console.log(`  ✓ Koleksiyon "${id}" oluşturuldu.`);
    return true;
  }
}

async function waitForAttributes(collectionId: string, expectedCount: number) {
  for (let i = 0; i < 30; i++) {
    const res = await databases.listAttributes(databaseId, collectionId);
    const ready = res.attributes.filter((a: any) => a.status === "available");
    if (ready.length >= expectedCount) return;
    await new Promise((r) => setTimeout(r, 1500));
  }
  console.warn(`  ! "${collectionId}" için öznitelikler beklenenden uzun sürdü, devam ediliyor.`);
}

async function safeCreateIndex(
  collectionId: string,
  key: string,
  type: IndexType,
  attributes: string[],
  orders?: string[]
) {
  try {
    await databases.createIndex(databaseId, collectionId, key, type, attributes, orders);
    console.log(`  ✓ İndeks "${key}" oluşturuldu.`);
  } catch (err: any) {
    if (err?.code === 409) {
      console.log(`  ✓ İndeks "${key}" zaten var.`);
    } else {
      console.warn(`  ! İndeks "${key}" oluşturulamadı: ${err?.message ?? err}`);
    }
  }
}

async function setupChats() {
  const created = await ensureCollection("chats", "Chats");
  if (created) {
    await databases.createStringAttribute(databaseId, "chats", "userId", 64, true);
    await databases.createStringAttribute(databaseId, "chats", "title", 200, true);
    await databases.createBooleanAttribute(databaseId, "chats", "pinned", true, false);
    await waitForAttributes("chats", 3);
  }
  await safeCreateIndex("chats", "userId_idx", IndexType.Key, ["userId"]);
}

async function setupMessages() {
  const created = await ensureCollection("messages", "Messages");
  if (created) {
    await databases.createStringAttribute(databaseId, "messages", "chatId", 64, true);
    await databases.createStringAttribute(databaseId, "messages", "userId", 64, true);
    await databases.createStringAttribute(databaseId, "messages", "role", 16, true);
    await databases.createStringAttribute(databaseId, "messages", "content", 1000000, true);
    await databases.createStringAttribute(databaseId, "messages", "model", 64, false);
    await databases.createDatetimeAttribute(databaseId, "messages", "editedAt", false);
    await waitForAttributes("messages", 6);
  }
  await safeCreateIndex("messages", "chatId_idx", IndexType.Key, ["chatId"]);
}

async function setupSubscriptions() {
  const created = await ensureCollection("subscriptions", "Subscriptions");
  if (created) {
    await databases.createStringAttribute(databaseId, "subscriptions", "userId", 64, true);
    await databases.createStringAttribute(databaseId, "subscriptions", "plan", 16, true, "FREE");
    await databases.createStringAttribute(databaseId, "subscriptions", "status", 16, true, "ACTIVE");
    await databases.createStringAttribute(databaseId, "subscriptions", "paddleSubscriptionId", 128, false);
    await databases.createStringAttribute(databaseId, "subscriptions", "paddleCustomerId", 128, false);
    await databases.createStringAttribute(databaseId, "subscriptions", "paddlePriceId", 128, false);
    await databases.createDatetimeAttribute(databaseId, "subscriptions", "currentPeriodEnd", false);
    await databases.createBooleanAttribute(databaseId, "subscriptions", "cancelAtPeriodEnd", true, false);
    await waitForAttributes("subscriptions", 8);
  }
  await safeCreateIndex("subscriptions", "userId_unique", IndexType.Unique, ["userId"]);
}

async function setupUsage() {
  const created = await ensureCollection("usage", "Usage");
  if (created) {
    await databases.createStringAttribute(databaseId, "usage", "userId", 64, true);
    await databases.createStringAttribute(databaseId, "usage", "date", 10, true);
    await databases.createIntegerAttribute(databaseId, "usage", "messageCount", true, 0);
    await databases.createIntegerAttribute(databaseId, "usage", "tokenCount", true, 0);
    await waitForAttributes("usage", 4);
  }
  await safeCreateIndex("usage", "userId_date_unique", IndexType.Unique, ["userId", "date"]);
}

async function main() {
  console.log("Appwrite kurulumu başlıyor...\n");
  await ensureDatabase();

  console.log("\nchats:");
  await setupChats();

  console.log("\nmessages:");
  await setupMessages();

  console.log("\nsubscriptions:");
  await setupSubscriptions();

  console.log("\nusage:");
  await setupUsage();

  console.log("\n✅ Appwrite kurulumu tamamlandı.");
}

main().catch((err) => {
  console.error("Kurulum sırasında hata oluştu:", err);
  process.exit(1);
});
