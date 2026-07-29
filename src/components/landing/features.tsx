"use client";

import { motion } from "framer-motion";
import {
  Zap,
  Code2,
  History,
  ShieldCheck,
  Gauge,
  MessageSquareText,
} from "lucide-react";

const FEATURES = [
  {
    icon: Zap,
    title: "Anlık Akan Yanıtlar",
    description:
      "Yanıtlar, siz okurken kelime kelime akar. Beklemek yok, cevap tam istediğiniz hızda gelir.",
  },
  {
    icon: Code2,
    title: "Kod Yazma ve Renklendirme",
    description:
      "Sözdizimi renklendirmeli kod blokları, tek tıkla kopyalama ve dile özel biçimlendirme.",
  },
  {
    icon: History,
    title: "Kalıcı Sohbet Geçmişi",
    description:
      "Tüm sohbetleriniz güvenle saklanır. İstediğiniz zaman yeniden adlandırın, arşivleyin veya silin.",
  },
  {
    icon: MessageSquareText,
    title: "Mesaj Düzenleme",
    description:
      "Gönderdiğiniz mesajı düzenleyin veya yanıtı yeniden oluşturun; sohbet akışı hep sizin kontrolünüzde.",
  },
  {
    icon: Gauge,
    title: "Öncelikli Hız",
    description:
      "Pro ve Business planlarında istekleriniz öncelikli kuyrukta işlenir, bekleme süresi minimuma iner.",
  },
  {
    icon: ShieldCheck,
    title: "Kurumsal Güvenlik",
    description:
      "Uçtan uca şifreleme, hız sınırlama ve izole oturumlarla verileriniz her zaman korunur.",
  },
];

export function Features() {
  return (
    <section id="features" className="relative py-24 md:py-32">
      <div className="container">
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <span className="text-xs font-medium uppercase tracking-widest text-teal">
            Özellikler
          </span>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight md:text-4xl">
            Gerçek işler için tasarlandı
          </h2>
          <p className="mt-4 text-muted-foreground">
            Her özellik, günlük çalışma akışınızı hızlandırmak için var — süs
            değil, araç.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
              className="group rounded-2xl border border-border bg-card p-6 transition-colors hover:border-violet/40"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-surface-2 transition-colors group-hover:bg-violet/15">
                <feature.icon className="h-5 w-5 text-violet-light" />
              </div>
              <h3 className="font-display text-lg font-medium">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
