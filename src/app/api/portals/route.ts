import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const all = searchParams.get("all") === "true";

    const session = all ? await getAdminSession() : null;

    const portals = await prisma.portal.findMany({
      where: session ? {} : { isActive: true },
      orderBy: { orderNumber: "asc" },
    });

    return NextResponse.json({ success: true, count: portals.length, data: portals });
  } catch (error) {
    console.error("GET /api/portals error:", error);
    return NextResponse.json({ error: "Không thể tải danh sách cổng dịch vụ." }, { status: 500 });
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
      nameVi,
      nameEn,
      descriptionVi,
      descriptionEn,
      url,
      icon = "ExternalLink",
      category = "EPORT",
      orderNumber = 0,
      isActive = true,
      isFeatured = true,
    } = body;

    if (!nameVi || !url) {
      return NextResponse.json(
        { error: "Vui lòng nhập Tên cổng và Đường dẫn URL." },
        { status: 400 }
      );
    }

    const portal = await prisma.portal.create({
      data: {
        nameVi: String(nameVi).trim(),
        nameEn: String(nameEn || nameVi).trim(),
        descriptionVi: descriptionVi ? String(descriptionVi).trim() : null,
        descriptionEn: descriptionEn ? String(descriptionEn).trim() : null,
        url: String(url).trim(),
        icon: String(icon).trim(),
        category: String(category).trim(),
        orderNumber: Number(orderNumber) || 0,
        isActive: Boolean(isActive),
        isFeatured: Boolean(isFeatured),
      },
    });

    return NextResponse.json({ success: true, data: portal }, { status: 201 });
  } catch (error) {
    console.error("POST /api/portals error:", error);
    return NextResponse.json({ error: "Không thể tạo cổng dịch vụ mới." }, { status: 500 });
  }
}
