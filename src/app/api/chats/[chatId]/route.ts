import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/appwrite/server";
import { getOwnedChat, updateChat, deleteChat } from "@/lib/db/chats";
import { listMessages } from "@/lib/db/messages";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ chatId: string }> }
) {
  const { chatId } = await params;
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  const chat = await getOwnedChat(user.$id, chatId);
  if (!chat) {
    return NextResponse.json({ error: "Sohbet bulunamadı." }, { status: 404 });
  }

  const messages = await listMessages(chatId);

  return NextResponse.json({
    chat: {
      id: chat.$id,
      title: chat.title,
      pinned: chat.pinned,
      createdAt: chat.$createdAt,
      updatedAt: chat.$updatedAt,
      messages: messages.map((m) => ({
        $id: m.$id,
        chatId: m.chatId,
        role: m.role,
        content: m.content,
        model: m.model,
        editedAt: m.editedAt,
        $createdAt: m.$createdAt,
      })),
    },
  });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ chatId: string }> }
) {
  const { chatId } = await params;
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  const owned = await getOwnedChat(user.$id, chatId);
  if (!owned) {
    return NextResponse.json({ error: "Sohbet bulunamadı." }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const data: { title?: string; pinned?: boolean } = {};
  if (typeof body?.title === "string" && body.title.trim()) {
    data.title = body.title.trim().slice(0, 80);
  }
  if (typeof body?.pinned === "boolean") {
    data.pinned = body.pinned;
  }

  const chat = await updateChat(chatId, data);
  return NextResponse.json({
    chat: { id: chat.$id, title: chat.title, pinned: chat.pinned, updatedAt: chat.$updatedAt },
  });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ chatId: string }> }
) {
  const { chatId } = await params;
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  const owned = await getOwnedChat(user.$id, chatId);
  if (!owned) {
    return NextResponse.json({ error: "Sohbet bulunamadı." }, { status: 404 });
  }

  await deleteChat(chatId);
  return NextResponse.json({ success: true });
}
