import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700"],
});

const body = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "600"],
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500"],
});

const appName = process.env.NEXT_PUBLIC_APP_NAME ?? "AI Platform";
const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: `${appName} — Türkçe Konuşan Yapay Zeka Asistanı`,
    template: `%s · ${appName}`,
  },
  description:
    "Mistral AI ile güçlendirilmiş, saniyeler içinde yanıt veren, kod yazan ve düşünen yapay zeka sohbet platformu.",
  keywords: ["yapay zeka", "ai chatbot", "mistral ai", "yapay zeka asistanı", "ai sohbet"],
  openGraph: {
    title: `${appName} — Türkçe Konuşan Yapay Zeka Asistanı`,
    description:
      "Mistral AI ile güçlendirilmiş, saniyeler içinde yanıt veren yapay zeka sohbet platformu.",
    url: appUrl,
    siteName: appName,
    locale: "tr_TR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${appName} — Türkçe Konuşan Yapay Zeka Asistanı`,
    description:
      "Mistral AI ile güçlendirilmiş, saniyeler içinde yanıt veren yapay zeka sohbet platformu.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr" className="dark" suppressHydrationWarning>
      <body
        className={`${display.variable} ${body.variable} ${mono.variable} font-sans`}
      >
        {children}
        <Toaster
          theme="dark"
          position="top-center"
          toastOptions={{
            style: {
              background: "hsl(var(--surface-2))",
              border: "1px solid hsl(var(--border))",
              color: "hsl(var(--foreground))",
            },
          }}
        />
      </body>
    </html>
  );
}
