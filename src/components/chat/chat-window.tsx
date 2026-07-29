"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Sparkles } from "lucide-react";
import { Message } from "@/components/chat/message";
import { Composer } from "@/components/chat/composer";
import type { ChatMessage } from "@/lib/types";

const SUGGESTIONS = [
  "React ve Next.js arasındaki fark nedir?",
  "Bana bir REST API için örnek bir Express sunucusu yaz",
  "Bu haftaki toplantı notlarımı özetlemek istiyorum, nasıl bir şablon önerirsin?",
  "Python'da liste ve tuple arasındaki farkı açıkla",
];

function makeTempId() {
  return `temp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function ChatWindow({
  chatId,
  initialMessages,
}: {
  chatId: string | null;
  initialMessages: ChatMessage[];
}) {
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [currentChatId, setCurrentChatId] = useState<string | null>(chatId);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  async function refreshFromServer(id: string) {
    const res = await fetch(`/api/chats/${id}`);
    if (res.ok) {
      const data = await res.json();
      setMessages(
        data.chat.messages.map((m: any) => ({
          id: m.$id,
          chatId: m.chatId,
          role: m.role,
          content: m.content,
          model: m.model ?? null,
          editedAt: m.editedAt ?? null,
          createdAt: m.$createdAt,
        }))
      );
    }
  }

  async function streamAssistantReply(payload: {
    chatId?: string | null;
    content?: string;
    regenerate?: boolean;
  }) {
    setError(null);
    setIsStreaming(true);

    const assistantTempId = makeTempId();
    setMessages((prev) => [
      ...prev,
      {
        id: assistantTempId,
        chatId: currentChatId ?? "",
        role: "ASSISTANT",
        content: "",
        model: null,
        editedAt: null,
        createdAt: new Date().toISOString(),
      },
    ]);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Bir hata oluştu. Lütfen tekrar deneyin.");
        setMessages((prev) => prev.filter((m) => m.id !== assistantTempId));
        setIsStreaming(false);
        return;
      }

      const newChatId = res.headers.get("X-Chat-Id");
      if (newChatId && newChatId !== currentChatId) {
        setCurrentChatId(newChatId);
        router.replace(`/dashboard/chat/${newChatId}`, { scroll: false });
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantTempId ? { ...m, content: m.content + chunk } : m
            )
          );
        }
      }

      const finalId = newChatId ?? currentChatId;
      if (finalId) await refreshFromServer(finalId);
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setError("Bağlantı hatası. Lütfen tekrar deneyin.");
      }
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
    }
  }

  function handleSend(content: string) {
    const tempUserId = makeTempId();
    setMessages((prev) => [
      ...prev,
      {
        id: tempUserId,
        chatId: currentChatId ?? "",
        role: "USER",
        content,
        model: null,
        editedAt: null,
        createdAt: new Date().toISOString(),
      },
    ]);
    streamAssistantReply({ chatId: currentChatId, content });
  }

  async function handleEditMessage(messageId: string, newContent: string) {
    if (messageId.startsWith("temp-")) return;
    await fetch(`/api/messages/${messageId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: newContent }),
    });

    const idx = messages.findIndex((m) => m.id === messageId);
    setMessages((prev) =>
      prev
        .slice(0, idx + 1)
        .map((m) => (m.id === messageId ? { ...m, content: newContent, editedAt: new Date().toISOString() } : m))
    );

    streamAssistantReply({ chatId: currentChatId, regenerate: true });
  }

  async function handleRegenerate() {
    const lastAssistant = [...messages].reverse().find((m) => m.role === "ASSISTANT");
    if (!lastAssistant || lastAssistant.id.startsWith("temp-")) return;

    await fetch(`/api/messages/${lastAssistant.id}`, { method: "DELETE" });
    setMessages((prev) => prev.filter((m) => m.id !== lastAssistant.id));
    streamAssistantReply({ chatId: currentChatId, regenerate: true });
  }

  function handleStop() {
    abortRef.current?.abort();
    setIsStreaming(false);
  }

  const lastAssistantIndex = [...messages]
    .map((m, i) => ({ m, i }))
    .reverse()
    .find((x) => x.m.role === "ASSISTANT")?.i;

  const isEmpty = messages.length === 0;

  return (
    <div className="flex h-screen flex-1 flex-col">
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        {isEmpty ? (
          <div className="flex h-full flex-col items-center justify-center px-4 text-center">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet to-teal">
              <Sparkles className="h-6 w-6 text-background" />
            </div>
            <h2 className="font-display text-2xl font-semibold">Bugün nasıl yardımcı olabilirim?</h2>
            <div className="mt-8 grid w-full max-w-2xl grid-cols-1 gap-2.5 sm:grid-cols-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => handleSend(s)}
                  className="rounded-xl border border-border bg-card px-4 py-3 text-left text-sm text-foreground/80 transition-colors hover:border-violet/40 hover:bg-surface-2"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-3xl py-6">
            {messages.map((m, i) => (
              <Message
                key={m.id}
                message={m}
                isLast={i === lastAssistantIndex}
                isStreaming={isStreaming && i === messages.length - 1 && m.role === "ASSISTANT"}
                onEdit={m.role === "USER" ? (content) => handleEditMessage(m.id, content) : undefined}
                onRegenerate={i === lastAssistantIndex ? handleRegenerate : undefined}
              />
            ))}
          </div>
        )}
      </div>

      <div className="mx-auto w-full max-w-3xl px-4 pb-6">
        {error && (
          <div className="mb-3 flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            <AlertTriangle className="h-4 w-4 flex-shrink-0" />
            {error}
          </div>
        )}
        <Composer onSend={handleSend} onStop={handleStop} isStreaming={isStreaming} disabled={isStreaming} />
        <p className="mt-2 text-center text-[11px] text-muted-foreground">
          Yapay zeka hata yapabilir. Önemli bilgileri doğrulayın.
        </p>
      </div>
    </div>
  );
}
