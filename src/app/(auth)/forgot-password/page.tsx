import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = { title: "Şifremi Unuttum" };

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Şifrenizi mi unuttunuz?"
      subtitle="E-posta adresinizi girin, size sıfırlama bağlantısı gönderelim"
      footer={
        <Link href="/login" className="font-medium text-violet-light hover:underline">
          Girişe geri dön
        </Link>
      }
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
