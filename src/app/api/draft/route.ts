import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

const VALID_SECTIONS = ["company_info", "banners", "services", "contacts", "portals"];

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const drafts = await prisma.contentDraft.findMany({
      orderBy: { updatedAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      count: drafts.length,
      data: drafts.map((d) => ({
        ...d,
        parsedPayload: (() => {
          try {
            return JSON.parse(d.payload);
          } catch {
            return null;
          }
        })(),
      })),
    });
  } catch (error) {
    console.error("GET /api/draft error:", error);
    return NextResponse.json({ error: "Không thể tải bản nháp." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { section, payload } = await req.json();

    if (!section || !VALID_SECTIONS.includes(section)) {
      return NextResponse.json(
        { error: "Phân khu bản nháp không hợp lệ." },
        { status: 400 }
      );
    }

    if (payload === undefined) {
      return NextResponse.json(
        { error: "Thiếu dữ liệu bản nháp." },
        { status: 400 }
      );
    }

    const draft = await prisma.contentDraft.upsert({
      where: { section },
      update: {
        payload: JSON.stringify(payload),
        updatedBy: session.name || session.email,
      },
      create: {
        section,
        payload: JSON.stringify(payload),
        updatedBy: session.name || session.email,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Đã lưu vào bản nháp (khách hàng chưa thấy thay đổi này).",
      data: draft,
    });
  } catch (error) {
    console.error("POST /api/draft error:", error);
    return NextResponse.json({ error: "Không thể lưu bản nháp." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const section = req.nextUrl.searchParams.get("section");

    if (section) {
      await prisma.contentDraft.deleteMany({ where: { section } });
    } else {
      await prisma.contentDraft.deleteMany({});
    }

    return NextResponse.json({
      success: true,
      message: "Đã hủy bản nháp và khôi phục về dữ liệu đang chạy.",
    });
  } catch (error) {
    console.error("DELETE /api/draft error:", error);
    return NextResponse.json({ error: "Không thể hủy bản nháp." }, { status: 500 });
  }
}
