import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export const PREVIEW_COOKIE_NAME = "itc_preview_mode";

export async function POST(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let targetSection: string | undefined;
    try {
      const body = await req.json();
      targetSection = body?.section;
    } catch {
      // empty body means publish all pending drafts
    }

    const drafts = await prisma.contentDraft.findMany({
      where: targetSection ? { section: targetSection } : {},
    });

    if (drafts.length === 0) {
      const response = NextResponse.json({
        success: true,
        publishedSections: [],
        message: "Không có bản nháp nào cần xuất bản.",
      });
      response.cookies.delete(PREVIEW_COOKIE_NAME);
      return response;
    }

    const publishedSections: string[] = [];

    await prisma.$transaction(async (tx) => {
      for (const draft of drafts) {
        const parsed = JSON.parse(draft.payload);

        if (draft.section === "company_info" && parsed && typeof parsed === "object") {
          await tx.setting.upsert({
            where: { key: "company_info" },
            update: { value: JSON.stringify(parsed) },
            create: { key: "company_info", value: JSON.stringify(parsed) },
          });
          publishedSections.push("company_info");
        } else if (draft.section === "banners" && Array.isArray(parsed)) {
          await tx.banner.deleteMany({});
          for (let i = 0; i < parsed.length; i++) {
            const b = parsed[i];
            await tx.banner.create({
              data: {
                ...(b.id && !String(b.id).startsWith("draft-") ? { id: b.id } : {}),
                titleVi: String(b.titleVi || ""),
                titleEn: String(b.titleEn || b.titleVi || ""),
                subTitleVi: b.subTitleVi ? String(b.subTitleVi) : null,
                subTitleEn: b.subTitleEn ? String(b.subTitleEn) : null,
                imageUrl: String(b.imageUrl || "/images/itc/cang.jpg"),
                linkUrl: b.linkUrl ? String(b.linkUrl) : null,
                orderNumber: Number(b.orderNumber ?? i + 1),
                isActive: Boolean(b.isActive ?? true),
              },
            });
          }
          publishedSections.push("banners");
        } else if (draft.section === "services" && Array.isArray(parsed)) {
          for (const s of parsed) {
            if (!s.id) continue;
            await tx.service.update({
              where: { id: s.id },
              data: {
                titleVi: String(s.titleVi || ""),
                titleEn: String(s.titleEn || ""),
                excerptVi: String(s.excerptVi || ""),
                excerptEn: String(s.excerptEn || ""),
                contentVi: String(s.contentVi || ""),
                contentEn: String(s.contentEn || ""),
                thumbnailUrl: s.thumbnailUrl || null,
                isFeatured: Boolean(s.isFeatured ?? true),
                aiAllowed: Boolean(s.aiAllowed ?? true),
              },
            });
          }
          publishedSections.push("services");
        } else if (draft.section === "contacts" && Array.isArray(parsed)) {
          await tx.departmentContact.deleteMany({});
          for (let i = 0; i < parsed.length; i++) {
            const c = parsed[i];
            await tx.departmentContact.create({
              data: {
                ...(c.id && !String(c.id).startsWith("draft-") ? { id: c.id } : {}),
                company: String(c.company || "SP_ITC"),
                departmentVi: String(c.departmentVi || ""),
                departmentEn: String(c.departmentEn || c.departmentVi || ""),
                phone: String(c.phone || ""),
                email: String(c.email || ""),
                location: c.location ? String(c.location) : null,
                orderNumber: Number(c.orderNumber ?? i + 1),
              },
            });
          }
          publishedSections.push("contacts");
        } else if (draft.section === "portals" && Array.isArray(parsed)) {
          await tx.portal.deleteMany({});
          for (let i = 0; i < parsed.length; i++) {
            const p = parsed[i];
            await tx.portal.create({
              data: {
                ...(p.id && !String(p.id).startsWith("draft-") ? { id: p.id } : {}),
                nameVi: String(p.nameVi || ""),
                nameEn: String(p.nameEn || p.nameVi || ""),
                descriptionVi: p.descriptionVi ? String(p.descriptionVi) : null,
                descriptionEn: p.descriptionEn ? String(p.descriptionEn) : null,
                url: String(p.url || ""),
                icon: String(p.icon || "Monitor"),
                category: String(p.category || "EPORT"),
                orderNumber: Number(p.orderNumber ?? i + 1),
                isActive: Boolean(p.isActive ?? true),
                isFeatured: Boolean(p.isFeatured ?? true),
              },
            });
          }
          publishedSections.push("portals");
        }
      }

      await tx.contentDraft.deleteMany({
        where: targetSection ? { section: targetSection } : {},
      });
    });

    revalidateTag("site-data", "max");
    revalidatePath("/");

    const response = NextResponse.json({
      success: true,
      publishedSections,
      message: "Đã xuất bản chính thức toàn bộ thay đổi ra Website!",
    });
    response.cookies.delete(PREVIEW_COOKIE_NAME);
    return response;
  } catch (error) {
    console.error("POST /api/draft/publish error:", error);
    return NextResponse.json(
      { error: "Lỗi khi xuất bản bản nháp ra trang chính thức." },
      { status: 500 }
    );
  }
}
