import { NextResponse } from "next/server";
import { createPublicClient } from "@/lib/appwrite/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const userId = searchParams.get("userId");
  const secret = searchParams.get("secret");

  if (userId && secret) {
    try {
      const { account } = createPublicClient();
      await account.updateVerification(userId, secret);
      return NextResponse.redirect(`${origin}/dashboard?verified=true`);
    } catch {
      // Falls through to the error redirect below.
    }
  }

  return NextResponse.redirect(`${origin}/dashboard?verified=false`);
}
