import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  try {
    const items = await prisma.aiKnowledge.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ success: true, data: items });
  } catch (error) {
    console.error("GET /api/ai-knowledge error:", error);
    return NextResponse.json({ error: "Lỗi tải dữ liệu AI Knowledge." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { title, content, category = "POLICY", isActive = true } = await req.json();
    if (!title || !content) {
      return NextResponse.json({ error: "Vui lòng nhập tiêu đề và nội dung." }, { status: 400 });
    }

    const created = await prisma.aiKnowledge.create({
      data: {
        title: String(title).trim(),
        content: String(content).trim(),
        category,
        isActive: Boolean(isActive),
      },
    });

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/ai-knowledge error:", error);
    return NextResponse.json({ error: "Không thể tạo mục kiến thức AI." }, { status: 500 });
  }
}
