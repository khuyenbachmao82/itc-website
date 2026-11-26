import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import PostsManager from "@/components/admin/PostsManager";

export const instant = false;

export default async function AdminPostsPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const posts = await prisma.post.findMany({
    orderBy: { publishedAt: "desc" },
  });

  const serialized = posts.map((p) => ({
    ...p,
    publishedAt: p.publishedAt.toISOString(),
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  }));

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <PostsManager initialPosts={serialized} />
    </main>
  );
}
