import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

function toSlug(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const publishedOnly = searchParams.get("published") === "true";
    const type = searchParams.get("type");
    const limit = Number(searchParams.get("limit") || 50);

    const where: Record<string, unknown> = {};
    if (publishedOnly) where.isPublished = true;
    if (type && ["NEWS", "ANNOUNCEMENT", "CAREER"].includes(type)) {
      where.type = type;
    }

    const posts = await prisma.post.findMany({
      where,
      orderBy: { publishedAt: "desc" },
      take: limit,
    });

    return NextResponse.json({ success: true, count: posts.length, data: posts });
  } catch (error) {
    console.error("GET /api/posts error:", error);
    return NextResponse.json({ error: "Không thể tải danh sách bài viết." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      type = "NEWS",
      titleVi,
      titleEn,
      summaryVi,
      summaryEn,
      contentVi,
      contentEn,
      thumbnailUrl,
      pdfAttachmentUrl,
      isPublished = true,
      aiAllowed = true,
    } = body;

    if (!titleVi || !contentVi) {
      return NextResponse.json(
        { error: "Vui lòng nhập ít nhất Tiêu đề (VI) và Nội dung (VI)." },
        { status: 400 }
      );
    }

    const baseSlug = toSlug(titleVi) || `post-${Date.now()}`;
    const existing = await prisma.post.findUnique({ where: { slug: baseSlug } });
    const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const post = await prisma.post.create({
      data: {
        slug,
        type,
        titleVi: String(titleVi).trim(),
        titleEn: String(titleEn || titleVi).trim(),
        summaryVi: String(summaryVi || "").trim(),
        summaryEn: String(summaryEn || summaryVi || "").trim(),
        contentVi: String(contentVi).trim(),
        contentEn: String(contentEn || contentVi).trim(),
        thumbnailUrl: thumbnailUrl || null,
        pdfAttachmentUrl: pdfAttachmentUrl || null,
        isPublished: Boolean(isPublished),
        aiAllowed: Boolean(aiAllowed),
      },
    });

    return NextResponse.json({ success: true, data: post }, { status: 201 });
  } catch (error) {
    console.error("POST /api/posts error:", error);
    return NextResponse.json({ error: "Không thể tạo bài viết." }, { status: 500 });
  }
}
