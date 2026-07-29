"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Bot, User } from "lucide-react";
import { Button } from "@/components/ui/button";

const DEMO = {
  question: "React'te useEffect ne işe yarar, kısaca özetler misin?",
  answer:
    "useEffect, bileşen render olduktan sonra çalışan bir yan etki (side effect) kancasıdır. Veri çekme, abonelikler ve DOM güncellemeleri gibi işlemler için kullanılır. Bağımlılık dizisi değiştiğinde yeniden çalışır.",
};

function useTypewriter(text: string, speed = 18, start = true) {
  const [output, setOutput] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!start) return;
    setOutput("");
    setDone(false);
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setOutput(text.slice(0, i));
      if (i >= text.length) {
        clearInterval(interval);
        setDone(true);
      }
    }, speed);
    return () => clearInterval(interval);
  }, [text, speed, start]);

  return { output, done };
}

function ChatDemo() {
  const [replay, setReplay] = useState(0);
  const { output, done } = useTypewriter(DEMO.answer, 16, true);

  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setReplay((r) => r + 1), 3200);
    return () => clearTimeout(t);
  }, [done]);

  return (
    <motion.div
      key={replay}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="glass-strong relative w-full max-w-lg rounded-2xl p-5 shadow-2xl"
    >
      <div className="mb-4 flex items-center gap-2 border-b border-border pb-3">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-2 text-xs text-muted-foreground">Yeni Sohbet</span>
      </div>

      <div className="mb-4 flex items-start justify-end gap-2">
        <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-surface-2 px-4 py-2.5 text-sm">
          {DEMO.question}
        </div>
        <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-surface-2">
          <User className="h-3.5 w-3.5 text-muted-foreground" />
        </div>
      </div>

      <div className="flex items-start gap-2">
        <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet to-teal">
          <Bot className="h-3.5 w-3.5 text-background" />
        </div>
        <div className="max-w-[85%] rounded-2xl rounded-tl-sm border border-border bg-surface px-4 py-2.5 text-sm leading-relaxed text-foreground/90">
          {output}
          {!done && (
            <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse-glow bg-violet-light align-middle" />
          )}
        </div>
      </div>
    </motion.div>
  );
}

export function Hero() {
  const appName = process.env.NEXT_PUBLIC_APP_NAME ?? "AI Platform";

  return (
    <section className="relative overflow-hidden pb-24 pt-40 md:pb-32 md:pt-48">
      <div className="absolute inset-0 -z-10 bg-grid-pattern bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_0%,black,transparent)]" />
      <div className="absolute inset-0 -z-10 bg-radial-fade" />

      <div className="container grid items-center gap-16 lg:grid-cols-[1.05fr_0.95fr]">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet/30 bg-violet/10 px-4 py-1.5 text-xs font-medium text-violet-light">
            <Sparkles className="h-3.5 w-3.5" />
            Mistral AI ile çalışır
          </div>

          <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight md:text-6xl">
            Düşünen, yazan
            <br />
            <span className="text-gradient">ve kod üreten</span>
            <br />
            yapay zeka ortağınız.
          </h1>

          <p className="mt-6 max-w-xl text-base text-muted-foreground md:text-lg">
            {appName}, sorularınızı anında yanıtlayan, kod yazan, belge özetleyen
            ve fikirlerinizi geliştiren yapay zeka sohbet platformudur. Saniyeler
            içinde akan yanıtlar, kalıcı sohbet geçmişi ve gerçek zamanlı üretkenlik.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/register">
                Ücretsiz Kullanmaya Başla
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href="#pricing">Fiyatlandırmayı Gör</a>
            </Button>
          </div>

          <div className="mt-10 flex items-center gap-6 text-xs text-muted-foreground">
            <span>✓ Kredi kartı gerekmez</span>
            <span>✓ Günlük 3 ücretsiz mesaj</span>
          </div>
        </motion.div>

        <div className="flex justify-center lg:justify-end">
          <div className="animate-float">
            <ChatDemo />
          </div>
        </div>
      </div>
    </section>
  );
}
