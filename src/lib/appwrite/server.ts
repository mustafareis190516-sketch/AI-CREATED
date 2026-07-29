import "server-only";
import { Client, Account, Databases } from "node-appwrite";
import { cookies } from "next/headers";
import { appwriteConfig, SESSION_COOKIE } from "@/lib/appwrite/config";

/**
 * Client scoped to the current logged-in user via their session cookie.
 * Use for anything that should run "as the user" (respects Appwrite permissions).
 */
export async function createSessionClient() {
  const cookieStore = await cookies();
  const session = cookieStore.get(SESSION_COOKIE)?.value;

  const client = new Client()
    .setEndpoint(appwriteConfig.endpoint)
    .setProject(appwriteConfig.projectId);

  if (session) {
    client.setSession(session);
  }

  return {
    client,
    account: new Account(client),
    databases: new Databases(client),
    hasSession: Boolean(session),
  };
}

/**
 * Unauthenticated, project-scoped client (no session, no API key).
 * Use for public auth endpoints: login, register, OAuth token exchange,
 * password recovery, email verification confirmation.
 */
export function createPublicClient() {
  const client = new Client()
    .setEndpoint(appwriteConfig.endpoint)
    .setProject(appwriteConfig.projectId);

  return { client, account: new Account(client) };
}

/**
 * Privileged client using the API key. Never expose to the browser.
 * Use for admin operations: creating sessions during login/OAuth,
 * writing documents on behalf of a user, etc.
 */
export function createAdminClient() {
  const client = new Client()
    .setEndpoint(appwriteConfig.endpoint)
    .setProject(appwriteConfig.projectId)
    .setKey(appwriteConfig.apiKey);

  return {
    client,
    account: new Account(client),
    databases: new Databases(client),
  };
}

/** Returns the currently logged-in user, or null if there is no valid session. */
export async function getCurrentUser() {
  const { account, hasSession } = await createSessionClient();
  if (!hasSession) return null;

  try {
    return await account.get();
  } catch {
    return null;
  }
}
