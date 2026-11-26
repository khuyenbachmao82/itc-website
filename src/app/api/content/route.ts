import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  try {
    const [services, banners, setting, departmentContacts] = await Promise.all([
      prisma.service.findMany({ orderBy: { orderNumber: "asc" } }),
      prisma.banner.findMany({ orderBy: { orderNumber: "asc" } }),
      prisma.setting.findUnique({ where: { key: "company_info" } }),
      prisma.departmentContact.findMany({ orderBy: { orderNumber: "asc" } }),
    ]);

    let companyInfo = null;
    if (setting?.value) {
      try {
        companyInfo = JSON.parse(setting.value);
      } catch {
        companyInfo = null;
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        services,
        banners,
        companyInfo,
        departmentContacts,
      },
    });
  } catch (error) {
    console.error("GET /api/content error:", error);
    return NextResponse.json({ error: "Không thể tải nội dung website." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { target, payload } = body;

    if (target === "banner") {
      const created = await prisma.banner.create({
        data: {
          titleVi: String(payload.titleVi || "Banner mới").trim(),
          titleEn: String(payload.titleEn || payload.titleVi || "New Banner").trim(),
          subTitleVi: payload.subTitleVi ? String(payload.subTitleVi).trim() : null,
          subTitleEn: payload.subTitleEn ? String(payload.subTitleEn).trim() : null,
          imageUrl: String(payload.imageUrl || "/images/itc/cang.jpg").trim(),
          linkUrl: payload.linkUrl ? String(payload.linkUrl).trim() : null,
          orderNumber: Number(payload.orderNumber || 0),
          isActive: payload.isActive !== undefined ? Boolean(payload.isActive) : true,
        },
      });
      return NextResponse.json({ success: true, data: created }, { status: 201 });
    }

    if (target === "department_contact") {
      const created = await prisma.departmentContact.create({
        data: {
          company: String(payload.company || "SP_ITC").trim(),
          departmentVi: String(payload.departmentVi || "").trim(),
          departmentEn: String(payload.departmentEn || payload.departmentVi || "").trim(),
          phone: String(payload.phone || "").trim(),
          email: String(payload.email || "").trim(),
          location: payload.location ? String(payload.location).trim() : null,
          orderNumber: Number(payload.orderNumber || 0),
        },
      });
      return NextResponse.json({ success: true, data: created }, { status: 201 });
    }

    return NextResponse.json({ error: "Invalid target" }, { status: 400 });
  } catch (error) {
    console.error("POST /api/content error:", error);
    return NextResponse.json({ error: "Không thể tạo mới." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { target, id, payload } = body;

    if (target === "company_info") {
      const updated = await prisma.setting.upsert({
        where: { key: "company_info" },
        update: { value: JSON.stringify(payload) },
        create: { key: "company_info", value: JSON.stringify(payload) },
      });
      return NextResponse.json({ success: true, data: updated });
    }

    if (target === "service" && id) {
      const updated = await prisma.service.update({
        where: { id },
        data: {
          ...(payload.titleVi !== undefined && { titleVi: String(payload.titleVi).trim() }),
          ...(payload.titleEn !== undefined && { titleEn: String(payload.titleEn).trim() }),
          ...(payload.excerptVi !== undefined && { excerptVi: String(payload.excerptVi).trim() }),
          ...(payload.excerptEn !== undefined && { excerptEn: String(payload.excerptEn).trim() }),
          ...(payload.contentVi !== undefined && { contentVi: String(payload.contentVi).trim() }),
          ...(payload.contentEn !== undefined && { contentEn: String(payload.contentEn).trim() }),
          ...(payload.thumbnailUrl !== undefined && { thumbnailUrl: payload.thumbnailUrl ? String(payload.thumbnailUrl).trim() : null }),
          ...(payload.icon !== undefined && { icon: String(payload.icon).trim() }),
          ...(payload.isFeatured !== undefined && { isFeatured: Boolean(payload.isFeatured) }),
          ...(payload.aiAllowed !== undefined && { aiAllowed: Boolean(payload.aiAllowed) }),
        },
      });
      return NextResponse.json({ success: true, data: updated });
    }

    if (target === "banner" && id) {
      const updated = await prisma.banner.update({
        where: { id },
        data: {
          ...(payload.titleVi !== undefined && { titleVi: String(payload.titleVi).trim() }),
          ...(payload.titleEn !== undefined && { titleEn: String(payload.titleEn).trim() }),
          ...(payload.subTitleVi !== undefined && { subTitleVi: String(payload.subTitleVi).trim() }),
          ...(payload.subTitleEn !== undefined && { subTitleEn: String(payload.subTitleEn).trim() }),
          ...(payload.imageUrl !== undefined && { imageUrl: String(payload.imageUrl).trim() }),
          ...(payload.linkUrl !== undefined && { linkUrl: payload.linkUrl ? String(payload.linkUrl).trim() : null }),
          ...(payload.orderNumber !== undefined && { orderNumber: Number(payload.orderNumber) }),
          ...(payload.isActive !== undefined && { isActive: Boolean(payload.isActive) }),
        },
      });
      return NextResponse.json({ success: true, data: updated });
    }

    if (target === "department_contact" && id) {
      const updated = await prisma.departmentContact.update({
        where: { id },
        data: {
          ...(payload.company !== undefined && { company: String(payload.company).trim() }),
          ...(payload.departmentVi !== undefined && { departmentVi: String(payload.departmentVi).trim() }),
          ...(payload.departmentEn !== undefined && { departmentEn: String(payload.departmentEn).trim() }),
          ...(payload.phone !== undefined && { phone: String(payload.phone).trim() }),
          ...(payload.email !== undefined && { email: String(payload.email).trim() }),
          ...(payload.location !== undefined && { location: payload.location ? String(payload.location).trim() : null }),
          ...(payload.orderNumber !== undefined && { orderNumber: Number(payload.orderNumber) }),
        },
      });
      return NextResponse.json({ success: true, data: updated });
    }

    return NextResponse.json({ error: "Invalid target" }, { status: 400 });
  } catch (error) {
    console.error("PATCH /api/content error:", error);
    return NextResponse.json({ error: "Không thể cập nhật nội dung." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const target = searchParams.get("target");
    const id = searchParams.get("id");

    if (!id || !target) {
      return NextResponse.json({ error: "Thiếu target hoặc id." }, { status: 400 });
    }

    if (target === "banner") {
      await prisma.banner.delete({ where: { id } });
      return NextResponse.json({ success: true });
    }

    if (target === "department_contact") {
      await prisma.departmentContact.delete({ where: { id } });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid target" }, { status: 400 });
  } catch (error) {
    console.error("DELETE /api/content error:", error);
    return NextResponse.json({ error: "Không thể xóa." }, { status: 500 });
  }
}
