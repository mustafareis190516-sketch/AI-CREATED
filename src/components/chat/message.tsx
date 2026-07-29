"use client";

import { useState } from "react";
import { Bot, User, Pencil, RotateCw, Copy, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Markdown } from "@/components/chat/markdown";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/lib/types";

export function Message({
  message,
  isLast,
  isStreaming,
  onEdit,
  onRegenerate,
}: {
  message: ChatMessage;
  isLast: boolean;
  isStreaming?: boolean;
  onEdit?: (content: string) => void;
  onRegenerate?: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(message.content);
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "USER";

  async function handleCopy() {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  function handleSaveEdit() {
    if (draft.trim() && draft.trim() !== message.content) {
      onEdit?.(draft.trim());
    }
    setEditing(false);
  }

  if (isUser) {
    return (
      <div className="group flex items-start justify-end gap-3 px-4 py-3">
        <div className="flex max-w-[75%] flex-col items-end">
          {editing ? (
            <div className="w-full min-w-[280px]">
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={Math.min(8, draft.split("\n").length + 1)}
                className="w-full resize-none rounded-xl border border-violet/40 bg-surface px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-violet"
                autoFocus
              />
              <div className="mt-2 flex justify-end gap-2">
                <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>
                  <X className="h-3.5 w-3.5" />
                  Vazgeç
                </Button>
                <Button size="sm" onClick={handleSaveEdit}>
                  Kaydet ve Yeniden Oluştur
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className="rounded-2xl rounded-tr-sm bg-surface-2 px-4 py-2.5 text-sm leading-relaxed">
                {message.content}
              </div>
              <div className="mt-1 flex items-center gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                {message.editedAt && (
                  <span className="text-[11px] text-muted-foreground">düzenlendi</span>
                )}
                <button
                  onClick={() => setEditing(true)}
                  className="rounded p-1 text-muted-foreground hover:text-foreground"
                  aria-label="Mesajı düzenle"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              </div>
            </>
          )}
        </div>
        <div className="mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-surface-2">
          <User className="h-3.5 w-3.5 text-muted-foreground" />
        </div>
      </div>
    );
  }

  return (
    <div className="group flex items-start gap-3 px-4 py-3">
      <div className="mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet to-teal">
        <Bot className="h-3.5 w-3.5 text-background" />
      </div>
      <div className="max-w-[80%] flex-1">
        <div className="rounded-2xl rounded-tl-sm border border-border bg-surface px-4 py-2.5 text-sm leading-relaxed text-foreground/90">
          <Markdown content={message.content || " "} />
          {isStreaming && (
            <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse-glow bg-violet-light align-middle" />
          )}
        </div>
        {!isStreaming && (
          <div
            className={cn(
              "mt-1 flex items-center gap-3 opacity-0 transition-opacity group-hover:opacity-100",
              isLast && "opacity-100"
            )}
          >
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground"
            >
              {copied ? <Check className="h-3 w-3 text-teal" /> : <Copy className="h-3 w-3" />}
              {copied ? "Kopyalandı" : "Kopyala"}
            </button>
            {isLast && onRegenerate && (
              <button
                onClick={onRegenerate}
                className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground"
              >
                <RotateCw className="h-3 w-3" />
                Yeniden Oluştur
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
