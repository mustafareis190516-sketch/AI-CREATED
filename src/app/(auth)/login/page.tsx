import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Giriş Yap" };

export default function LoginPage() {
  return (
    <AuthShell
      title="Tekrar hoş geldiniz"
      subtitle="Hesabınıza giriş yaparak sohbete devam edin"
      footer={
        <>
          Hesabınız yok mu?{" "}
          <Link href="/register" className="font-medium text-violet-light hover:underline">
            Ücretsiz kayıt olun
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthShell>
  );
}
