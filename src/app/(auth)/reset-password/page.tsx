import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata: Metadata = { title: "Şifreyi Sıfırla" };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ userId?: string; secret?: string }>;
}) {
  const { userId, secret } = await searchParams;

  return (
    <AuthShell
      title="Yeni şifre belirleyin"
      subtitle="Hesabınız için yeni bir şifre oluşturun"
    >
      <ResetPasswordForm userId={userId} secret={secret} />
    </AuthShell>
  );
}
