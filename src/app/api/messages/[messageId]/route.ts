import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/appwrite/server";
import { getOwnedMessage, editMessageAndTruncate, deleteMessage } from "@/lib/db/messages";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ messageId: string }> }
) {
  const { messageId } = await params;
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  const message = await getOwnedMessage(user.$id, messageId);
  if (!message) {
    return NextResponse.json({ error: "Mesaj bulunamadı." }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const content: string | undefined = body?.content?.trim();
  if (!content) {
    return NextResponse.json({ error: "Mesaj içeriği boş olamaz." }, { status: 400 });
  }

  const updated = await editMessageAndTruncate(message, content);
  return NextResponse.json({ message: updated });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ messageId: string }> }
) {
  const { messageId } = await params;
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  const message = await getOwnedMessage(user.$id, messageId);
  if (!message) {
    return NextResponse.json({ error: "Mesaj bulunamadı." }, { status: 404 });
  }

  await deleteMessage(messageId);
  return NextResponse.json({ success: true });
}
