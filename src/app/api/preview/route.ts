import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";

export const PREVIEW_COOKIE_NAME = "itc_preview_mode";

export async function POST(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const enabled = body?.enabled !== false;

    const response = NextResponse.json({
      success: true,
      previewEnabled: enabled,
    });

    if (enabled) {
      const isHttps =
        req.headers.get("x-forwarded-proto") === "https" ||
        req.nextUrl.protocol === "https:";

      response.cookies.set(PREVIEW_COOKIE_NAME, "1", {
        httpOnly: true,
        sameSite: "lax",
        secure: isHttps,
        path: "/",
        maxAge: 60 * 60 * 4, // 4 hours
      });
    } else {
      response.cookies.delete(PREVIEW_COOKIE_NAME);
    }

    return response;
  } catch (error) {
    console.error("POST /api/preview error:", error);
    return NextResponse.json(
      { error: "Không thể thay đổi chế độ xem trước." },
      { status: 500 }
    );
  }
}
