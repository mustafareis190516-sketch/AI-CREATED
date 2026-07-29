"use client";

import { Client, Account } from "appwrite";
import { appwriteConfig } from "@/lib/appwrite/config";

export function createBrowserAppwriteClient() {
  const client = new Client()
    .setEndpoint(appwriteConfig.endpoint)
    .setProject(appwriteConfig.projectId);

  return { client, account: new Account(client) };
}
