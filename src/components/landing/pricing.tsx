"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const PLANS = [
  {
    name: "Free",
    price: "0",
    period: "sonsuza kadar",
    description: "Denemek ve günlük hafif kullanım için.",
    features: ["Günlük 3 mesaj", "Standart yanıt hızı", "Sohbet geçmişi"],
    cta: "Ücretsiz Başla",
    href: "/register",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "6.99",
    period: "/ay",
    description: "Yoğun kullanım ve daha güçlü model için.",
    features: [
      "Günde 1000 mesaj",
      "Öncelikli yanıt hızı",
      "En gelişmiş Mistral modeli",
      "Öncelikli destek",
    ],
    cta: "Pro'ya Geç",
    href: "/register?plan=pro",
    highlighted: true,
  },
  {
    name: "Business",
    price: "19.99",
    period: "/ay",
    description: "Ekipler ve yüksek hacimli kullanım için.",
    features: [
      "Çok yüksek kullanım limiti",
      "En hızlı yanıt önceliği",
      "Tüm gelecek özellikler",
      "Öncelikli destek",
    ],
    cta: "Business'a Geç",
    href: "/register?plan=business",
    highlighted: false,
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="relative py-24 md:py-32">
      <div className="container">
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <span className="text-xs font-medium uppercase tracking-widest text-teal">
            Fiyatlandırma
          </span>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight md:text-4xl">
            İhtiyacınıza göre basit fiyatlandırma
          </h2>
          <p className="mt-4 text-muted-foreground">
            İstediğiniz zaman yükseltin, düşürün veya iptal edin. Gizli ücret yok.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {PLANS.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className={`relative flex flex-col rounded-2xl border p-7 ${
                plan.highlighted
                  ? "border-violet/50 bg-gradient-to-b from-violet/10 to-transparent shadow-[0_0_40px_-12px_hsl(var(--violet)/0.5)]"
                  : "border-border bg-card"
              }`}
            >
              {plan.highlighted && (
                <Badge className="absolute -top-3 left-7">En Popüler</Badge>
              )}

              <h3 className="font-display text-lg font-medium">{plan.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{plan.description}</p>

              <div className="mt-6 flex items-baseline gap-1">
                <span className="font-display text-4xl font-semibold">
                  ${plan.price}
                </span>
                <span className="text-sm text-muted-foreground">{plan.period}</span>
              </div>

              <ul className="mt-7 flex flex-1 flex-col gap-3">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm">
                    <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-teal" />
                    <span className="text-foreground/85">{f}</span>
                  </li>
                ))}
              </ul>

              <Button
                asChild
                className="mt-8"
                variant={plan.highlighted ? "default" : "outline"}
              >
                <Link href={plan.href}>{plan.cta}</Link>
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
