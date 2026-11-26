import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import MediaManager from "@/components/admin/MediaManager";

export const instant = false;

export default async function AdminMediaPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const mediaList = await prisma.media.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const serialized = mediaList.map((m) => ({
    ...m,
    createdAt: m.createdAt.toISOString(),
  }));

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <MediaManager initialMedia={serialized} />
    </main>
  );
}
