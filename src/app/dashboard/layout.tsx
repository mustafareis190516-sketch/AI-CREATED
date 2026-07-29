import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/appwrite/server";
import { getUsageStatus } from "@/lib/db/usage";
import { PLAN_LABELS } from "@/lib/plans";
import { ChatSidebar } from "@/components/chat/sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const usage = await getUsageStatus(user.$id);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <ChatSidebar
        userLabel={user.name || user.email}
        plan={PLAN_LABELS[usage.plan]}
        remaining={usage.remaining}
        limit={usage.limit}
      />
      {children}
    </div>
  );
}
