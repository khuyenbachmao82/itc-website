import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import FeedbackManager from "@/components/admin/FeedbackManager";

export const instant = false;

export default async function AdminFeedbackPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const feedbacks = await prisma.feedback.findMany({
    orderBy: { createdAt: "desc" },
  });

  const serialized = feedbacks.map((f) => ({
    ...f,
    createdAt: f.createdAt.toISOString(),
    repliedAt: f.repliedAt ? f.repliedAt.toISOString() : null,
  }));

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <FeedbackManager initialFeedbacks={serialized} />
    </main>
  );
}
