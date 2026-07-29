export const appwriteConfig = {
  endpoint: process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT ?? "https://cloud.appwrite.io/v1",
  projectId: process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID ?? "",
  apiKey: process.env.APPWRITE_API_KEY ?? "",
  databaseId: process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID ?? "main",
  collections: {
    chats: "chats",
    messages: "messages",
    subscriptions: "subscriptions",
    usage: "usage",
  },
  bucketFiles: "user_files",
} as const;

export const SESSION_COOKIE = "ai_platform_session";
