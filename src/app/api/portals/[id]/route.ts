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

    const updated = await prisma.portal.update({
      where: { id },
      data: {
        ...(body.nameVi !== undefined && { nameVi: String(body.nameVi).trim() }),
        ...(body.nameEn !== undefined && { nameEn: String(body.nameEn).trim() }),
        ...(body.descriptionVi !== undefined && { descriptionVi: body.descriptionVi ? String(body.descriptionVi).trim() : null }),
        ...(body.descriptionEn !== undefined && { descriptionEn: body.descriptionEn ? String(body.descriptionEn).trim() : null }),
        ...(body.url !== undefined && { url: String(body.url).trim() }),
        ...(body.icon !== undefined && { icon: String(body.icon).trim() }),
        ...(body.category !== undefined && { category: String(body.category).trim() }),
        ...(body.orderNumber !== undefined && { orderNumber: Number(body.orderNumber) }),
        ...(body.isActive !== undefined && { isActive: Boolean(body.isActive) }),
        ...(body.isFeatured !== undefined && { isFeatured: Boolean(body.isFeatured) }),
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("PATCH /api/portals/[id] error:", error);
    return NextResponse.json({ error: "Không thể cập nhật cổng dịch vụ." }, { status: 500 });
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
    await prisma.portal.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/portals/[id] error:", error);
    return NextResponse.json({ error: "Không thể xóa cổng dịch vụ." }, { status: 500 });
  }
}
