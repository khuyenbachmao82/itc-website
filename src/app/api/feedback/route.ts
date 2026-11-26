import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`feedback:${ip}`, 5, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        {
          error: "Bạn đã gửi nhiều yêu cầu liên tiếp. Vui lòng thử lại sau ít phút hoặc gọi Hotline 24/7.",
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { fullName, companyName, email, phone, subject, message } = body;

    const trimmedName = String(fullName || "").trim();
    const trimmedEmail = String(email || "").trim();
    const trimmedPhone = String(phone || "").trim();
    const trimmedMessage = String(message || "").trim();

    if (!trimmedName || !trimmedEmail || !trimmedPhone || !trimmedMessage) {
      return NextResponse.json(
        { error: "Vui lòng điền đầy đủ các thông tin bắt buộc (Họ tên, Email, Số điện thoại, Nội dung)." },
        { status: 400 }
      );
    }

    if (trimmedName.length < 2 || trimmedName.length > 100) {
      return NextResponse.json({ error: "Họ và tên không hợp lệ (2 - 100 ký tự)." }, { status: 400 });
    }

    if (trimmedPhone.length < 8 || trimmedPhone.length > 20) {
      return NextResponse.json({ error: "Số điện thoại không hợp lệ." }, { status: 400 });
    }

    if (trimmedMessage.length < 5 || trimmedMessage.length > 2000) {
      return NextResponse.json({ error: "Nội dung phản ánh cần từ 5 đến 2000 ký tự." }, { status: 400 });
    }

    const feedback = await prisma.feedback.create({
      data: {
        fullName: trimmedName,
        companyName: companyName ? String(companyName).trim() : null,
        email: trimmedEmail,
        phone: trimmedPhone,
        subject: subject ? String(subject).trim() : "Phản hồi từ website",
        message: trimmedMessage,
        status: "NEW",
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Phản ánh của quý khách đã được tiếp nhận thành công. Bộ phận CSKH ITC sẽ liên hệ sớm nhất!",
        feedbackId: feedback.id,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Lỗi khi tiếp nhận feedback:", error);
    return NextResponse.json(
      { error: "Có lỗi xảy ra khi lưu phản ánh. Vui lòng thử lại sau." },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const list = await prisma.feedback.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return NextResponse.json({ success: true, count: list.length, data: list });
  } catch (error) {
    console.error("Lỗi khi tải danh sách feedback:", error);
    return NextResponse.json({ error: "Lỗi truy vấn cơ sở dữ liệu." }, { status: 500 });
  }
}
