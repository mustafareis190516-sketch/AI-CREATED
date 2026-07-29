"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { GoogleButton } from "@/components/auth/google-button";
import { registerAction, type ActionState } from "@/lib/actions/auth";

const initialState: ActionState = { success: false, message: "" };

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerAction, initialState);
  const [showPassword, setShowPassword] = useState(false);

  if (state.success) {
    return (
      <div className="flex flex-col items-center gap-3 py-4 text-center">
        <CheckCircle2 className="h-10 w-10 text-teal" />
        <p className="text-sm text-foreground/90">{state.message}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <GoogleButton />

      <div className="flex items-center gap-3">
        <Separator className="flex-1" />
        <span className="text-xs text-muted-foreground">veya e-posta ile</span>
        <Separator className="flex-1" />
      </div>

      <form action={formAction} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="fullName">Ad Soyad</Label>
          <Input id="fullName" name="fullName" placeholder="Ayşe Yılmaz" autoComplete="name" required />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="email">E-posta</Label>
          <Input id="email" name="email" type="email" placeholder="ad@sirket.com" autoComplete="email" required />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="password">Şifre</Label>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="En az 8 karakter"
              autoComplete="new-password"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="confirmPassword">Şifre Tekrar</Label>
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type={showPassword ? "text" : "password"}
            placeholder="••••••••"
            autoComplete="new-password"
            required
          />
        </div>

        {state.message && <p className="text-sm text-destructive">{state.message}</p>}

        <Button type="submit" disabled={pending} className="mt-1">
          {pending && <Loader2 className="h-4 w-4 animate-spin" />}
          Hesap Oluştur
        </Button>

        <p className="text-center text-xs text-muted-foreground">
          Kayıt olarak{" "}
          <a href="/terms-of-service" className="text-violet-light hover:underline">
            Kullanım Şartları
          </a>{" "}
          ve{" "}
          <a href="/privacy-policy" className="text-violet-light hover:underline">
            Gizlilik Politikası
          </a>
          'nı kabul etmiş olursunuz.
        </p>
      </form>
    </div>
  );
}
