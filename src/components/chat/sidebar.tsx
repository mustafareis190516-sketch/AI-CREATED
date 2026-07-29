"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Plus,
  MessageSquare,
  MoreHorizontal,
  Pencil,
  Trash2,
  Pin,
  PinOff,
  Sparkles,
  LogOut,
  Settings,
  CreditCard,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { signOutAction } from "@/lib/actions/auth";
import { cn } from "@/lib/utils";
import type { ChatSummary } from "@/lib/types";

export function ChatSidebar({
  userLabel,
  plan,
  remaining,
  limit,
}: {
  userLabel: string;
  plan: string;
  remaining: number;
  limit: number;
}) {
  const router = useRouter();
  const params = useParams<{ chatId?: string }>();
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [renameTarget, setRenameTarget] = useState<ChatSummary | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<ChatSummary | null>(null);
  const [, startTransition] = useTransition();

  async function loadChats() {
    try {
      const res = await fetch("/api/chats");
      if (res.ok) {
        const data = await res.json();
        setChats(data.chats);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadChats();
  }, [params?.chatId]);

  async function handleNewChat() {
    router.push("/dashboard");
  }

  async function handleTogglePin(chat: ChatSummary) {
    await fetch(`/api/chats/${chat.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pinned: !chat.pinned }),
    });
    loadChats();
  }

  async function handleRenameSubmit() {
    if (!renameTarget || !renameValue.trim()) return;
    await fetch(`/api/chats/${renameTarget.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: renameValue.trim() }),
    });
    setRenameTarget(null);
    loadChats();
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    await fetch(`/api/chats/${deleteTarget.id}`, { method: "DELETE" });
    const wasActive = params?.chatId === deleteTarget.id;
    setDeleteTarget(null);
    await loadChats();
    if (wasActive) {
      startTransition(() => router.push("/dashboard"));
    }
  }

  const usagePct = limit > 0 ? Math.min(100, Math.round(((limit - remaining) / limit) * 100)) : 0;

  return (
    <aside className="flex h-screen w-72 flex-shrink-0 flex-col border-r border-border bg-surface">
      <div className="flex items-center gap-2 px-4 py-4">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet to-teal">
          <Sparkles className="h-3.5 w-3.5 text-background" />
        </div>
        <span className="font-display text-sm font-semibold">
          {process.env.NEXT_PUBLIC_APP_NAME ?? "AI Platform"}
        </span>
      </div>

      <div className="px-3">
        <Button onClick={handleNewChat} className="w-full justify-start" variant="secondary">
          <Plus className="h-4 w-4" />
          Yeni Sohbet
        </Button>
      </div>

      <div className="mt-4 flex-1 overflow-y-auto px-3 pb-3">
        <p className="px-2 pb-2 text-xs font-medium text-muted-foreground">Sohbetler</p>

        {loading && (
          <div className="flex flex-col gap-1.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-9 animate-pulse rounded-lg bg-surface-2/60" />
            ))}
          </div>
        )}

        {!loading && chats.length === 0 && (
          <p className="px-2 py-4 text-center text-xs text-muted-foreground">
            Henüz sohbet yok. Yeni bir sohbet başlatın.
          </p>
        )}

        <div className="flex flex-col gap-0.5">
          {chats.map((chat) => {
            const active = params?.chatId === chat.id;
            return (
              <div
                key={chat.id}
                className={cn(
                  "group flex items-center gap-1 rounded-lg pr-1 transition-colors",
                  active ? "bg-surface-2" : "hover:bg-surface-2/60"
                )}
              >
                <Link
                  href={`/dashboard/chat/${chat.id}`}
                  className="flex min-w-0 flex-1 items-center gap-2 px-2.5 py-2 text-sm"
                >
                  {chat.pinned ? (
                    <Pin className="h-3.5 w-3.5 flex-shrink-0 text-violet-light" />
                  ) : (
                    <MessageSquare className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" />
                  )}
                  <span className="truncate text-foreground/90">{chat.title}</span>
                </Link>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      className="rounded-md p-1.5 text-muted-foreground opacity-0 transition-opacity hover:bg-surface hover:text-foreground group-hover:opacity-100 data-[state=open]:opacity-100"
                      aria-label="Sohbet seçenekleri"
                    >
                      <MoreHorizontal className="h-3.5 w-3.5" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={() => {
                        setRenameTarget(chat);
                        setRenameValue(chat.title);
                      }}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Yeniden Adlandır
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleTogglePin(chat)}>
                      {chat.pinned ? (
                        <PinOff className="h-3.5 w-3.5" />
                      ) : (
                        <Pin className="h-3.5 w-3.5" />
                      )}
                      {chat.pinned ? "Sabitlemeyi Kaldır" : "Sabitle"}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem destructive onClick={() => setDeleteTarget(chat)}>
                      <Trash2 className="h-3.5 w-3.5" />
                      Sil
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            );
          })}
        </div>
      </div>

      <div className="border-t border-border p-3">
        <div className="mb-3 rounded-xl bg-surface-2/60 p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-foreground/90">{plan} Plan</span>
            <span className="text-muted-foreground">
              {remaining}/{limit} mesaj kaldı
            </span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet to-teal transition-all"
              style={{ width: `${usagePct}%` }}
            />
          </div>
          {plan === "FREE" && (
            <Link
              href="/pricing"
              className="mt-2 block text-center text-xs font-medium text-violet-light hover:underline"
            >
              Yükselt →
            </Link>
          )}
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left transition-colors hover:bg-surface-2">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet to-teal text-xs font-medium text-background">
                {userLabel.slice(0, 1).toUpperCase()}
              </div>
              <span className="truncate text-sm text-foreground/90">{userLabel}</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuItem asChild>
              <Link href="/settings">
                <Settings className="h-3.5 w-3.5" />
                Ayarlar
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/billing">
                <CreditCard className="h-3.5 w-3.5" />
                Faturalama
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild destructive>
              <form action={signOutAction} className="w-full">
                <button type="submit" className="flex w-full items-center gap-2">
                  <LogOut className="h-3.5 w-3.5" />
                  Çıkış Yap
                </button>
              </form>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Dialog open={!!renameTarget} onOpenChange={(open) => !open && setRenameTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sohbeti Yeniden Adlandır</DialogTitle>
            <DialogDescription>Bu sohbet için yeni bir başlık girin.</DialogDescription>
          </DialogHeader>
          <Input
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleRenameSubmit()}
            autoFocus
            maxLength={80}
          />
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Vazgeç</Button>
            </DialogClose>
            <Button onClick={handleRenameSubmit}>Kaydet</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sohbeti Sil</DialogTitle>
            <DialogDescription>
              "{deleteTarget?.title}" kalıcı olarak silinecek. Bu işlem geri alınamaz.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Vazgeç</Button>
            </DialogClose>
            <Button variant="destructive" onClick={handleDeleteConfirm}>
              Sil
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </aside>
  );
}
