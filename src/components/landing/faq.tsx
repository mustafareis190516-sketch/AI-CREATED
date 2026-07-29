"use client";

import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const FAQS = [
  {
    q: "Ücretsiz planda günlük mesaj limiti nasıl işliyor?",
    a: "Free planda her gün 3 mesaj hakkınız vardır. Limit her gün gece yarısı otomatik olarak sıfırlanır. Limit dolduğunda Pro veya Business planına geçerek kullanmaya devam edebilirsiniz.",
  },
  {
    q: "Aboneliğimi istediğim zaman iptal edebilir miyim?",
    a: "Evet. Aboneliğinizi hesap ayarlarınızdan tek tıkla iptal edebilirsiniz. İptal sonrası, mevcut faturalama döneminizin sonuna kadar plan avantajlarınız devam eder.",
  },
  {
    q: "Hangi ödeme yöntemlerini destekliyorsunuz?",
    a: "Ödemeler Paddle altyapısı üzerinden güvenle işlenir; kredi kartı ve banka kartı ile ödeme yapabilirsiniz.",
  },
  {
    q: "Sohbet geçmişim güvende mi?",
    a: "Tüm sohbetleriniz şifreli bağlantılar üzerinden saklanır ve yalnızca sizin hesabınızdan erişilebilir.",
  },
  {
    q: "Pro ve Business arasındaki fark nedir?",
    a: "Business planı çok daha yüksek günlük kullanım limiti, en hızlı yanıt önceliği ve platforma eklenecek tüm gelecek özelliklere erken erişim sunar.",
  },
];

export function FAQ() {
  return (
    <section id="faq" className="relative py-24 md:py-32">
      <div className="container">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <span className="text-xs font-medium uppercase tracking-widest text-teal">
            SSS
          </span>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight md:text-4xl">
            Sıkça sorulan sorular
          </h2>
        </div>

        <div className="mx-auto max-w-2xl">
          <AccordionPrimitive.Root type="single" collapsible className="flex flex-col gap-3">
            {FAQS.map((item, i) => (
              <AccordionPrimitive.Item
                key={i}
                value={`item-${i}`}
                className="overflow-hidden rounded-xl border border-border bg-card"
              >
                <AccordionPrimitive.Header>
                  <AccordionPrimitive.Trigger
                    className={cn(
                      "group flex w-full items-center justify-between px-5 py-4 text-left text-sm font-medium",
                      "transition-colors hover:text-violet-light"
                    )}
                  >
                    {item.q}
                    <ChevronDown className="h-4 w-4 flex-shrink-0 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180" />
                  </AccordionPrimitive.Trigger>
                </AccordionPrimitive.Header>
                <AccordionPrimitive.Content className="overflow-hidden px-5 text-sm text-muted-foreground data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
                  <p className="pb-4">{item.a}</p>
                </AccordionPrimitive.Content>
              </AccordionPrimitive.Item>
            ))}
          </AccordionPrimitive.Root>
        </div>
      </div>
    </section>
  );
}
