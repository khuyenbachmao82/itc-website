import nodemailer from "nodemailer";

interface FeedbackEmailParams {
  recipientEmail: string;
  recipientName: string;
  feedbackId: string;
  subject: string;
  inquiryMessage: string;
  adminReply: string;
  repliedBy?: string;
}

export async function sendFeedbackReplyEmail(params: FeedbackEmailParams): Promise<{ sent: boolean; messageId?: string; reason?: string }> {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || `"Cảng Quốc Tế SP-ITC" <${user || "cskh@sp-itc.com.vn"}>`;

  if (!host || !user || !pass) {
    console.info("[Mailer] SMTP credentials not fully configured in environment. Skipping email dispatch.");
    return { sent: false, reason: "SMTP_NOT_CONFIGURED" };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: {
        user,
        pass,
      },
    });

    const ticketCode = `SPITC-${params.feedbackId.slice(0, 8).toUpperCase()}`;

    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #1e293b; background-color: #f1f5f9; margin: 0; padding: 20px; }
    .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.06); border: 1px solid #e2e8f0; }
    .header { background: linear-gradient(135deg, #0f2c59 0%, #1e3a8a 100%); color: #ffffff; padding: 28px 24px; text-align: left; }
    .header h1 { margin: 0 0 6px 0; font-size: 20px; font-weight: 700; letter-spacing: -0.5px; }
    .header p { margin: 0; font-size: 13px; color: #cbd5e1; }
    .badge { display: inline-block; background: #f59e0b; color: #ffffff; font-size: 11px; font-weight: 700; padding: 3px 10px; border-radius: 9999px; margin-top: 8px; }
    .body { padding: 28px 24px; }
    .greeting { font-size: 15px; margin-bottom: 16px; }
    .box { background: #f8fafc; border-left: 4px solid #0f2c59; padding: 14px 18px; margin: 18px 0; border-radius: 0 8px 8px 0; }
    .box-title { font-size: 12px; text-transform: uppercase; font-weight: 700; color: #64748b; margin-bottom: 6px; }
    .reply-box { background: #eff6ff; border-left: 4px solid #3b82f6; padding: 16px 18px; margin: 20px 0; border-radius: 0 8px 8px 0; }
    .reply-title { font-size: 12px; text-transform: uppercase; font-weight: 700; color: #1d4ed8; margin-bottom: 6px; }
    .reply-content { font-size: 14px; color: #1e293b; white-space: pre-wrap; line-height: 1.6; }
    .footer { background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 20px 24px; font-size: 12px; color: #64748b; }
    .footer strong { color: #0f2c59; }
    .hotline { font-size: 14px; font-weight: 700; color: #0284c7; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>CẢNG CONTAINER QUỐC TẾ SP-ITC</h1>
      <p>Hệ thống Tiếp nhận & Phản hồi Ý kiến Khách hàng</p>
      <div class="badge">Mã yêu cầu: #${ticketCode}</div>
    </div>
    <div class="body">
      <div class="greeting">
        Kính gửi Quý khách <strong>${params.recipientName}</strong>,
      </div>
      <p>Cảng SP-ITC xin trân trọng cảm ơn Quý khách đã gửi ý kiến đóng góp / yêu cầu dịch vụ liên quan đến: <strong>"${params.subject}"</strong>.</p>
      
      <div class="box">
        <div class="box-title">Nội dung câu hỏi / phản ánh của Quý khách:</div>
        <div style="font-size: 13px; color: #475569; font-style: italic;">"${params.inquiryMessage}"</div>
      </div>

      <div class="reply-box">
        <div class="reply-title">Phản hồi chính thức từ Ban Quản lý Khai thác Cảng SP-ITC:</div>
        <div class="reply-content">${params.adminReply}</div>
      </div>

      <p style="font-size: 13px; color: #475569;">
        Nếu Quý khách cần hỗ trợ thêm thông tin chi tiết hoặc có thắc mắc liên quan, xin vui lòng liên hệ trực tiếp với chúng tôi qua thông tin bên dưới.
      </p>
    </div>
    <div class="footer">
      <p style="margin: 0 0 6px 0;"><strong>CÔNG TY CỔ PHẦN VẬN TẢI VÀ THƯƠNG MẠI QUỐC TẾ (ITC CORP)</strong></p>
      <p style="margin: 0 0 4px 0;">Địa chỉ: Đường Đặng Thanh Hiếu, Phường Phú Hữu, TP. Thủ Đức, TP. Hồ Chí Minh</p>
      <p style="margin: 0 0 4px 0;">Tổng đài Hỗ trợ 24/7: <span class="hotline">(+84) 944 685 050</span> | Email: cskh@sp-itc.com.vn</p>
      <p style="margin: 8px 0 0 0; font-size: 11px; color: #94a3b8;">Email này được gửi tự động từ hệ thống điều hành Cảng SP-ITC. Quý khách vui lòng không trả lời trực tiếp email tự động này.</p>
    </div>
  </div>
</body>
</html>
    `;

    const info = await transporter.sendMail({
      from,
      to: params.recipientEmail,
      subject: `[SP-ITC] Phản hồi yêu cầu #${ticketCode}: ${params.subject}`,
      html: htmlContent,
    });

    return { sent: true, messageId: info.messageId };
  } catch (error) {
    console.error("[Mailer] Failed to send feedback reply email:", error);
    return {
      sent: false,
      reason: error instanceof Error ? error.message : "SEND_ERROR",
    };
  }
}
