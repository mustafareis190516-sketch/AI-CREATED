# AI Platform — Faz 1 + Faz 2

ChatGPT seviyesinde bir AI SaaS platformu: Next.js 15 + Appwrite (Auth + Database) + Mistral AI.

## İçerik

- **Landing Page**: Hero (canlı sohbet demosu), Özellikler, Fiyatlandırma, SSS, Footer
- **Auth**: Email/şifre girişi, Google OAuth, şifre sıfırlama, email doğrulama (Appwrite Auth)
- **Dashboard**: ChatGPT tarzı arayüz — sol menü, sohbet geçmişi, yeniden adlandırma, sabitleme, silme
- **Sohbet**: Mistral AI ile gerçek zamanlı streaming, markdown + kod renklendirme + kopyalama, mesaj düzenleme, yanıt yeniden oluşturma
- **Kullanım limitleri**: Free/Pro/Business plan bazlı günlük mesaj limiti takibi (Appwrite Database)
- **Güvenlik**: Route koruması (middleware), güvenlik header'ları, server-side API key kullanımı

## Kurulum

### 1. Bağımlılıkları yükle

```bash
npm install
```

### 2. Appwrite projesi oluştur

1. [cloud.appwrite.io](https://cloud.appwrite.io) üzerinde yeni proje oluşturun, **Project ID**'yi kopyalayın.
2. **Auth → Settings → Email/Password**'ü aktif edin.
3. **Auth → Settings → OAuth2 Providers → Google**'ı açın, Google Cloud Console'dan aldığınız Client ID/Secret'i girin.
4. **Auth → Settings → Redirect URLs** kısmına şunu ekleyin: `http://localhost:3000/auth/callback` (prod'da gerçek domain).
5. **Overview → Integrations → API Keys** kısmından, `databases.read`, `databases.write`, `users.read`, `users.write`, `sessions.write` scope'larıyla bir **API Key** oluşturun.
6. **Databases → Create Database** ile boş bir veritabanı oluşturun, **Database ID**'yi kopyalayın (koleksiyonları script otomatik kuracak).

### 3. Ortam değişkenlerini ayarla

```bash
cp .env.example .env.local
```

`.env.local` içine Appwrite Endpoint, Project ID, API Key, Database ID ve `NEXT_PUBLIC_APP_NAME` değerlerini girin.
`MISTRAL_API_KEY` alanını da doldurun ([console.mistral.ai](https://console.mistral.ai) üzerinden alınır).
(Paddle, Resend anahtarları Faz 3'te kullanılacak — şimdilik boş bırakabilirsiniz.)

### 4. Appwrite koleksiyonlarını otomatik oluştur

```bash
npm run db:setup
```

Bu komut `chats`, `messages`, `subscriptions`, `usage` koleksiyonlarını ve gerekli öznitelik/indeksleri
Appwrite'ta otomatik olarak oluşturur. Tekrar çalıştırmak güvenlidir (var olanları atlar).

### 5. Geliştirme sunucusunu başlat

```bash
npm run dev
```

`http://localhost:3000` — landing page, `/register` — kayıt akışı, `/dashboard` — sohbet arayüzü.

## Klasör Yapısı

```
src/
├── app/
│   ├── (auth)/                    # login, register, forgot/reset password
│   ├── auth/{callback,confirm}/   # OAuth + email doğrulama route handler'ları
│   ├── api/
│   │   ├── chat/route.ts          # Mistral streaming endpoint
│   │   ├── chats/                 # sohbet CRUD
│   │   └── messages/[messageId]/  # mesaj düzenleme/silme
│   ├── dashboard/
│   │   ├── layout.tsx             # sidebar + auth guard
│   │   ├── page.tsx               # yeni sohbet / karşılama ekranı
│   │   └── chat/[chatId]/page.tsx # mevcut sohbet
│   ├── layout.tsx, page.tsx, globals.css
├── components/
│   ├── auth/       # auth formları
│   ├── chat/        # sidebar, chat-window, message, composer, markdown, code-block
│   ├── landing/     # landing page bölümleri
│   └── ui/          # shadcn/ui bileşenleri
├── lib/
│   ├── actions/auth.ts       # server actions (Appwrite Auth)
│   ├── appwrite/              # client, server, session, config
│   ├── db/                    # chats, messages, subscriptions, usage (Appwrite Database)
│   ├── mistral/client.ts      # streaming Mistral API istemcisi
│   ├── plans.ts, validations/
│   └── utils.ts, types.ts
└── middleware.ts
scripts/
└── appwrite-setup.ts   # `npm run db:setup` ile çalışır
```

## Sırada: Faz 3

- Paddle abonelik entegrasyonu (checkout, webhook, upgrade/downgrade/cancel)
- Admin paneli (toplam kullanıcı, gelir, aktif aboneler, mesaj sayısı)
- Profile / Settings / Billing sayfaları
