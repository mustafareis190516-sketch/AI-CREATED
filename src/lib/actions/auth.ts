"use server";

import { redirect } from "next/navigation";
import { ID, OAuthProvider, AppwriteException } from "node-appwrite";
import { createPublicClient, createSessionClient } from "@/lib/appwrite/server";
import { setSessionCookie, clearSessionCookie } from "@/lib/appwrite/session";
import { ensureSubscription } from "@/lib/db/subscriptions";
import {
  loginSchema,
  registerSchema,
  forgotPasswordSchema,
} from "@/lib/validations/auth";

export type ActionState = {
  success: boolean;
  message: string;
};

function siteUrl() {
  return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
}

export async function loginAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0].message };
  }

  const { account } = createPublicClient();

  try {
    const session = await account.createEmailPasswordSession(
      parsed.data.email,
      parsed.data.password
    );
    await setSessionCookie(session.secret, session.expire);
  } catch (err) {
    if (err instanceof AppwriteException && err.code === 401) {
      return { success: false, message: "E-posta veya şifre hatalı." };
    }
    return { success: false, message: "Giriş sırasında bir hata oluştu." };
  }

  redirect("/dashboard");
}

export async function registerAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = registerSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0].message };
  }

  const { account } = createPublicClient();

  try {
    const user = await account.create(
      ID.unique(),
      parsed.data.email,
      parsed.data.password,
      parsed.data.fullName
    );

    await ensureSubscription(user.$id);

    // Log the new user in immediately, then fire off a verification email.
    const session = await account.createEmailPasswordSession(
      parsed.data.email,
      parsed.data.password
    );
    await setSessionCookie(session.secret, session.expire);

    const { account: sessionAccount } = await createSessionClient();
    await sessionAccount.createVerification(`${siteUrl()}/auth/confirm`);
  } catch (err) {
    if (err instanceof AppwriteException && err.code === 409) {
      return { success: false, message: "Bu e-posta adresi zaten kayıtlı." };
    }
    return { success: false, message: "Kayıt sırasında bir hata oluştu." };
  }

  redirect("/dashboard?welcome=true");
}

export async function signInWithGoogleAction() {
  const { account } = createPublicClient();

  const redirectUrl = await account.createOAuth2Token(
    OAuthProvider.Google,
    `${siteUrl()}/auth/callback`,
    `${siteUrl()}/login?error=google_oauth_failed`
  );

  redirect(redirectUrl.toString());
}

export async function forgotPasswordAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = forgotPasswordSchema.safeParse({ email: formData.get("email") });

  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0].message };
  }

  const { account } = createPublicClient();

  try {
    await account.createRecovery(parsed.data.email, `${siteUrl()}/reset-password`);
  } catch {
    // Intentionally ignored — never leak whether an email is registered.
  }

  return {
    success: true,
    message: "E-posta adresiniz kayıtlıysa, şifre sıfırlama bağlantısı gönderildi.",
  };
}

export async function resetPasswordAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const userId = formData.get("userId")?.toString();
  const secret = formData.get("secret")?.toString();
  const password = formData.get("password")?.toString();
  const confirmPassword = formData.get("confirmPassword")?.toString();

  if (!userId || !secret) {
    return { success: false, message: "Bağlantı geçersiz veya süresi dolmuş." };
  }
  if (!password || password.length < 8) {
    return { success: false, message: "Şifre en az 8 karakter olmalı." };
  }
  if (password !== confirmPassword) {
    return { success: false, message: "Şifreler eşleşmiyor." };
  }

  const { account } = createPublicClient();

  try {
    await account.updateRecovery(userId, secret, password);
  } catch {
    return {
      success: false,
      message: "Şifre güncellenemedi. Bağlantının süresi dolmuş olabilir.",
    };
  }

  redirect("/login?reset=success");
}

export async function signOutAction() {
  const { account, hasSession } = await createSessionClient();

  if (hasSession) {
    try {
      await account.deleteSession("current");
    } catch {
      // Session may already be invalid — clearing the cookie below is enough.
    }
  }

  await clearSessionCookie();
  redirect("/login");
}
