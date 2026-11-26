import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await req.json();

    const updated = await prisma.post.update({
      where: { id },
      data: {
        ...(body.type !== undefined && { type: body.type }),
        ...(body.titleVi !== undefined && { titleVi: String(body.titleVi).trim() }),
        ...(body.titleEn !== undefined && { titleEn: String(body.titleEn).trim() }),
        ...(body.summaryVi !== undefined && { summaryVi: String(body.summaryVi).trim() }),
        ...(body.summaryEn !== undefined && { summaryEn: String(body.summaryEn).trim() }),
        ...(body.contentVi !== undefined && { contentVi: String(body.contentVi).trim() }),
        ...(body.contentEn !== undefined && { contentEn: String(body.contentEn).trim() }),
        ...(body.thumbnailUrl !== undefined && { thumbnailUrl: body.thumbnailUrl || null }),
        ...(body.pdfAttachmentUrl !== undefined && { pdfAttachmentUrl: body.pdfAttachmentUrl || null }),
        ...(body.isPublished !== undefined && { isPublished: Boolean(body.isPublished) }),
        ...(body.aiAllowed !== undefined && { aiAllowed: Boolean(body.aiAllowed) }),
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("PATCH /api/posts/[id] error:", error);
    return NextResponse.json({ error: "Không thể cập nhật bài viết." }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    await prisma.post.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/posts/[id] error:", error);
    return NextResponse.json({ error: "Không thể xóa bài viết." }, { status: 500 });
  }
}
