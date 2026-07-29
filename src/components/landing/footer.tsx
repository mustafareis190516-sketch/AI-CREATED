import Link from "next/link";
import { Sparkles } from "lucide-react";

const COLUMNS = [
  {
    title: "Ürün",
    links: [
      { label: "Özellikler", href: "#features" },
      { label: "Fiyatlandırma", href: "#pricing" },
      { label: "SSS", href: "#faq" },
    ],
  },
  {
    title: "Hesap",
    links: [
      { label: "Giriş Yap", href: "/login" },
      { label: "Kayıt Ol", href: "/register" },
      { label: "Şifremi Unuttum", href: "/forgot-password" },
    ],
  },
  {
    title: "Yasal",
    links: [
      { label: "Gizlilik Politikası", href: "/privacy-policy" },
      { label: "Kullanım Şartları", href: "/terms-of-service" },
      { label: "İletişim", href: "/contact" },
    ],
  },
];

export function Footer() {
  const appName = process.env.NEXT_PUBLIC_APP_NAME ?? "AI Platform";

  return (
    <footer className="border-t border-border py-16">
      <div className="container">
        <div className="grid gap-10 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet to-teal">
                <Sparkles className="h-4 w-4 text-background" />
              </div>
              <span className="font-display text-lg font-semibold">{appName}</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm text-muted-foreground">
              Mistral AI ile güçlendirilmiş yapay zeka sohbet platformu.
            </p>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h4 className="text-sm font-medium text-foreground">{col.title}</h4>
              <ul className="mt-4 flex flex-col gap-3">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
          <span>
            © {new Date().getFullYear()} {appName}. Tüm hakları saklıdır.
          </span>
          <span>Türkiye'de ❤️ ile geliştirildi.</span>
        </div>
      </div>
    </footer>
  );
}
