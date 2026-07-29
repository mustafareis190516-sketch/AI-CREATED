import { NextResponse } from "next/server";
import { createPublicClient } from "@/lib/appwrite/server";
import { setSessionCookie } from "@/lib/appwrite/session";
import { ensureSubscription } from "@/lib/db/subscriptions";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const userId = searchParams.get("userId");
  const secret = searchParams.get("secret");

  if (!userId || !secret) {
    return NextResponse.redirect(`${origin}/login?error=oauth_failed`);
  }

  try {
    const { account } = createPublicClient();
    const session = await account.createSession(userId, secret);
    await setSessionCookie(session.secret, session.expire);
    await ensureSubscription(userId);
  } catch {
    return NextResponse.redirect(`${origin}/login?error=oauth_failed`);
  }

  return NextResponse.redirect(`${origin}/dashboard`);
}
