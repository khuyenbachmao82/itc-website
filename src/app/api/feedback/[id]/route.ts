import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { sendFeedbackReplyEmail } from "@/lib/mailer";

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
    const { status, adminReply } = await req.json();

    const updateData: Record<string, unknown> = {};
    if (status && ["NEW", "IN_PROGRESS", "RESOLVED"].includes(status)) {
      updateData.status = status;
    }
    if (adminReply !== undefined) {
      updateData.adminReply = String(adminReply).trim();
    }

    if (status === "RESOLVED" || (adminReply && String(adminReply).trim().length > 0)) {
      updateData.repliedBy = session.name || session.email;
      updateData.repliedAt = new Date();
    }

    const previousFeedback = await prisma.feedback.findUnique({
      where: { id },
    });

    if (!previousFeedback) {
      return NextResponse.json({ error: "Không tìm thấy phản hồi." }, { status: 404 });
    }

    const updated = await prisma.feedback.update({
      where: { id },
      data: updateData,
    });

    // If an admin reply is newly provided or modified, attempt email dispatch
    let emailDispatch: { sent: boolean; messageId?: string; reason?: string } = {
      sent: false,
      reason: "NO_NEW_REPLY",
    };
    const trimmedReply = adminReply !== undefined ? String(adminReply).trim() : "";
    if (trimmedReply.length > 0 && previousFeedback.email) {
      emailDispatch = await sendFeedbackReplyEmail({
        recipientEmail: previousFeedback.email,
        recipientName: previousFeedback.fullName,
        feedbackId: previousFeedback.id,
        subject: previousFeedback.subject,
        inquiryMessage: previousFeedback.message,
        adminReply: trimmedReply,
        repliedBy: session.name || session.email,
      });
    }

    return NextResponse.json({
      success: true,
      message: "Đã lưu phản hồi thành công!",
      data: updated,
      emailSent: emailDispatch.sent,
    });
  } catch (error) {
    console.error("PATCH /api/feedback/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật phản hồi." },
      { status: 500 }
    );
  }
}
