import { NextRequest, NextResponse } from "next/server";
import { writeFile, unlink } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
  "image/gif",
  "application/pdf",
]);

const ALLOWED_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".svg",
  ".gif",
  ".pdf",
]);

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
const MAX_DOC_SIZE = 15 * 1024 * 1024; // 15 MB

export async function POST(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const category = (formData.get("category") as string) || "GENERAL";
    const altVi = (formData.get("altVi") as string) || "";
    const altEn = (formData.get("altEn") as string) || "";

    if (!file) {
      return NextResponse.json({ error: "Không tìm thấy file tải lên." }, { status: 400 });
    }

    const ext = path.extname(file.name).toLowerCase();
    const mimeType = file.type || "application/octet-stream";

    if (!ALLOWED_EXTENSIONS.has(ext) || !ALLOWED_MIME_TYPES.has(mimeType)) {
      return NextResponse.json(
        { error: "Định dạng file không được phép. Chỉ chấp nhận ảnh (JPG, PNG, WEBP, SVG, GIF) hoặc văn bản PDF." },
        { status: 400 }
      );
    }

    const isPdf = ext === ".pdf" || mimeType === "application/pdf";
    const maxSize = isPdf ? MAX_DOC_SIZE : MAX_IMAGE_SIZE;
    if (file.size > maxSize) {
      const limitMb = isPdf ? 15 : 5;
      return NextResponse.json(
        { error: `Dung lượng file vượt quá giới hạn cho phép (${limitMb}MB).` },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Sanitize filename & add timestamp
    const safeName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}${ext}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    const filePath = path.join(uploadDir, safeName);

    await writeFile(filePath, buffer);

    const fileUrl = `/uploads/${safeName}`;

    // Record into Media table
    const media = await prisma.media.create({
      data: {
        filename: safeName,
        originalName: file.name,
        mimeType,
        size: file.size,
        url: fileUrl,
        altVi,
        altEn,
        category,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Tải file lên thành công!",
      media,
    });
  } catch (error) {
    console.error("Lỗi upload file:", error);
    return NextResponse.json({ error: "Không thể upload file." }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const mediaList = await prisma.media.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return NextResponse.json({ success: true, count: mediaList.length, data: mediaList });
  } catch (error) {
    console.error("Lỗi lấy danh sách media:", error);
    return NextResponse.json({ error: "Không thể lấy danh sách media." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Thiếu ID media cần xóa." }, { status: 400 });
    }

    const media = await prisma.media.findUnique({ where: { id } });
    if (!media) {
      return NextResponse.json({ error: "Không tìm thấy file media." }, { status: 404 });
    }

    // Try deleting physical file
    try {
      const filePath = path.join(process.cwd(), "public", "uploads", media.filename);
      await unlink(filePath);
    } catch {
      // Ignore if already deleted on disk
    }

    await prisma.media.delete({ where: { id } });
    return NextResponse.json({ success: true, message: "Đã xóa file media." });
  } catch (error) {
    console.error("Lỗi xóa media:", error);
    return NextResponse.json({ error: "Không thể xóa file media." }, { status: 500 });
  }
}
