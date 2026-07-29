import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Kayıt Ol" };

export default function RegisterPage() {
  return (
    <AuthShell
      title="Hesabınızı oluşturun"
      subtitle="Saniyeler içinde başlayın, kredi kartı gerekmez"
      footer={
        <>
          Zaten bir hesabınız var mı?{" "}
          <Link href="/login" className="font-medium text-violet-light hover:underline">
            Giriş yapın
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthShell>
  );
}
