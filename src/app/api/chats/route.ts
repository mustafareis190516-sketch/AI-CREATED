import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/appwrite/server";
import { listChats, createChat } from "@/lib/db/chats";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  const docs = await listChats(user.$id);
  const chats = docs.map((c) => ({
    id: c.$id,
    title: c.title,
    pinned: c.pinned,
    createdAt: c.$createdAt,
    updatedAt: c.$updatedAt,
  }));

  return NextResponse.json({ chats });
}

export async function POST() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  const chat = await createChat(user.$id, "Yeni Sohbet");
  return NextResponse.json({
    chat: { id: chat.$id, title: chat.title, pinned: chat.pinned, createdAt: chat.$createdAt, updatedAt: chat.$updatedAt },
  });
}
