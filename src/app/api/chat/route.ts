import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/appwrite/server";
import { getUsageStatus, incrementUsage } from "@/lib/db/usage";
import { getModelForPlan } from "@/lib/plans";
import { streamChatCompletion, type MistralMessage } from "@/lib/mistral/client";
import { createChat, getOwnedChat, touchChat } from "@/lib/db/chats";
import { createMessage, listRecentMessages } from "@/lib/db/messages";

export const runtime = "nodejs";
export const maxDuration = 60;

const SYSTEM_PROMPT =
  "Sen yardımsever, dürüst ve teknik konularda yetkin bir Türkçe yapay zeka asistanısın. " +
  "Kod örnekleri verirken uygun dil etiketiyle markdown kod bloğu kullan. Kısa ve net cevap ver, " +
  "gerektiğinde adım adım açıkla.";

function buildChatTitle(content: string): string {
  const clean = content.replace(/\s+/g, " ").trim();
  return clean.length > 48 ? `${clean.slice(0, 48).trimEnd()}…` : clean || "Yeni Sohbet";
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const chatId: string | undefined = body?.chatId ?? undefined;
  const content: string | undefined = body?.content?.trim();
  const regenerate: boolean = Boolean(body?.regenerate);

  if (!regenerate && !content) {
    return NextResponse.json({ error: "Mesaj içeriği boş olamaz." }, { status: 400 });
  }

  const usage = await getUsageStatus(user.$id);
  if (!usage.canSend) {
    return NextResponse.json(
      {
        error:
          usage.plan === "FREE"
            ? "Günlük ücretsiz mesaj limitinize ulaştınız. Yükseltme yaparak devam edebilirsiniz."
            : "Günlük mesaj limitinize ulaştınız.",
        limitReached: true,
      },
      { status: 429 }
    );
  }

  let chat = chatId ? await getOwnedChat(user.$id, chatId) : null;
  if (!chat && chatId) {
    return NextResponse.json({ error: "Sohbet bulunamadı." }, { status: 404 });
  }
  if (!chat) {
    chat = await createChat(user.$id, buildChatTitle(content ?? "Yeni Sohbet"));
  }

  if (!regenerate && content) {
    await createMessage({ chatId: chat.$id, userId: user.$id, role: "USER", content });
  }

  const history = await listRecentMessages(chat.$id);
  const mistralMessages: MistralMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
    ...history.map((m) => ({
      role: m.role.toLowerCase() as "user" | "assistant",
      content: m.content,
    })),
  ];

  const model = getModelForPlan(usage.plan);
  const encoder = new TextEncoder();
  let fullText = "";
  let streamError: string | null = null;
  const chatId_ = chat.$id;

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const delta of streamChatCompletion({ model, messages: mistralMessages })) {
          fullText += delta;
          controller.enqueue(encoder.encode(delta));
        }
      } catch (err) {
        streamError = err instanceof Error ? err.message : "Bilinmeyen hata";
        controller.enqueue(
          encoder.encode(
            "\n\n[Bir hata oluştu, lütfen tekrar deneyin. Sorun devam ederse destek ile iletişime geçin.]"
          )
        );
      } finally {
        controller.close();

        if (fullText.trim()) {
          await createMessage({
            chatId: chatId_,
            userId: user.$id,
            role: "ASSISTANT",
            content: fullText,
            model,
          });
          await touchChat(chatId_);
          if (!streamError) {
            await incrementUsage(user.$id, fullText.length);
          }
        }
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Chat-Id": chat.$id,
      "Cache-Control": "no-cache, no-transform",
    },
  });
}
