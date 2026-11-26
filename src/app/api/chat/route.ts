import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`chat:${ip}`, 20, 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        {
          error: "Quý khách gửi tin nhắn quá nhanh. Vui lòng đợi vài giây rồi thử lại.",
        },
        { status: 429 }
      );
    }

    const { message, lang = "vi", history = [] } = await req.json();

    if (!message || !String(message).trim()) {
      return NextResponse.json(
        { error: lang === "vi" ? "Vui lòng nhập câu hỏi." : "Please enter a question." },
        { status: 400 }
      );
    }

    const userQuestion = String(message).trim();

    // 1. Fetch ONLY Admin-approved content from Database
    const [aiRules, services, posts, contacts, setting] = await Promise.all([
      prisma.aiKnowledge.findMany({ where: { isActive: true } }),
      prisma.service.findMany({ where: { aiAllowed: true }, orderBy: { orderNumber: "asc" } }),
      prisma.post.findMany({
        where: { isPublished: true, aiAllowed: true },
        orderBy: { publishedAt: "desc" },
        take: 10,
      }),
      prisma.departmentContact.findMany({ orderBy: { orderNumber: "asc" } }),
      prisma.setting.findUnique({ where: { key: "company_info" } }),
    ]);

    const companyInfo = setting?.value ? JSON.parse(setting.value) : {};

    // Build strict knowledge context
    const contextParts: string[] = [];

    if (companyInfo.portNameVi) {
      contextParts.push(
        `[THÔNG TIN CHUNG CẢNG]\n- Tên: ${companyInfo.portNameVi} (${companyInfo.portNameEn})\n- Mã cảng (UN/LOCODE): ${companyInfo.portCode || "VNSPITC"}\n- Địa chỉ: ${companyInfo.addressVi}\n- Hotline 24/7: ${companyInfo.hotline}\n- Email CSKH: ${companyInfo.email}\n- Link e-Port Tracking: ${companyInfo.ePortUrl}\n- Link SmartHub: ${companyInfo.smarthubUrl}`
      );
    }

    // 1.1. Real-time Container Tracking Intent Detection
    const cntrMatch = userQuestion.match(/\b([A-Za-z]{4}\d{6,7})\b/);
    if (cntrMatch) {
      const cntrNo = cntrMatch[1].toUpperCase();
      try {
        const trackRes = await fetch(`${req.nextUrl.origin}/api/integration/tracking?query=${cntrNo}`);
        if (trackRes.ok) {
          const trackJson = await trackRes.json();
          if (trackJson.data) {
            const d = trackJson.data;
            contextParts.push(
              `[KẾT QUẢ TRA CỨU CONTAINER THỰC TẾ TỪ HỆ THỐNG CẢNG]\n` +
              `- Số container: ${d.containerNo} (${d.sizeType})\n` +
              `- Hãng tàu: ${d.carrier.name}\n` +
              `- Trạng thái: ${d.statusTextVi} (${d.statusTextEn})\n` +
              `- Vị trí bãi cảng: ${d.yardLocation.block}, ${d.yardLocation.bay}, ${d.yardLocation.row}, ${d.yardLocation.tier}\n` +
              `- Trạng thái hải quan: ${d.customs.statusTextVi}\n` +
              `- Số seal: ${d.details.sealNo} | Trọng lượng: ${d.details.grossWeight}\n` +
              `- Tàu/Chuyến: ${d.details.vesselName} / ${d.details.voyage}\n` +
              `- Hạn miễn lưu bãi: Còn ${d.details.daysRemaining} ngày (Hết hạn: ${new Date(d.details.freeStorageUntil).toLocaleDateString("vi-VN")})\n` +
              `- Đường dẫn làm lệnh e-Port: ${d.actions.ePortUrl}`
            );
          }
        }
      } catch (err) {
        console.warn("[Chat] Tracking context lookup error:", err);
      }
    }

    if (aiRules.length > 0) {
      contextParts.push(
        `[QUY TẮC & KIẾN THỨC CHUẨN DO ADMIN DUYỆT]\n` +
          aiRules.map((r) => `- (${r.category}) ${r.title}: ${r.content}`).join("\n")
      );
    }

    if (services.length > 0) {
      contextParts.push(
        `[DỊCH VỤ ĐƯỢC PHÉP TƯ VẤN]\n` +
          services
            .map(
              (s) =>
                `- ${s.titleVi} (${s.titleEn}): ${s.excerptVi} | Chi tiết: ${s.contentVi}`
            )
            .join("\n")
      );
    }

    if (posts.length > 0) {
      contextParts.push(
        `[TIN TỨC & THÔNG BÁO MỚI NHẤT ĐƯỢC PHÉP TRÍCH DẪN]\n` +
          posts
            .map((p) => `- [${p.type}] ${p.titleVi}: ${p.summaryVi} (${p.contentVi})`)
            .join("\n")
      );
    }

    if (contacts.length > 0) {
      contextParts.push(
        `[DANH BẠ PHÒNG BAN]\n` +
          contacts
            .map((c) => `- ${c.departmentVi}: SĐT ${c.phone}, Email ${c.email}`)
            .join("\n")
      );
    }

    const knowledgeBase = contextParts.join("\n\n");

    const apiKey = process.env.GEMINI_API_KEY;

    // 2. If GEMINI_API_KEY is configured, call Gemini 2.5 Flash
    if (apiKey) {
      const ai = new GoogleGenAI({ apiKey });
      const systemInstruction = `Bạn là Trợ lý AI chính thức của Cảng Container Quốc tế SP-ITC và Công ty ITC Corp.
NGUYÊN TẮC BẮT BUỘC:
1. Chỉ được phép trả lời dựa trên [KHUÔN KHỔ DỮ LIỆU CHÍNH THỨC] dưới đây. Tuyệt đối KHÔNG tự bịa đặt thông tin, giá cước, hoặc lịch tàu không có trong dữ liệu.
2. Nếu câu hỏi nằm ngoài khuôn khổ dữ liệu, hãy lịch sự xin lỗi và hướng dẫn khách hàng liên hệ Hotline CSKH 24/7: ${companyInfo.hotline || "(+84) 944 685 050"} hoặc gửi yêu cầu qua Form Phản ánh trên website.
3. Trả lời ngắn gọn, chuyên nghiệp, lịch sự bằng ngôn ngữ của khách hàng (${lang === "en" ? "Tiếng Anh" : "Tiếng Việt"}).

[KHUÔN KHỔ DỮ LIỆU CHÍNH THỨC]
${knowledgeBase}`;

      const historyContents = Array.isArray(history)
        ? history.slice(-8).map((h: { role: string; text: string }) => ({
            role: h.role === "assistant" ? "model" : "user",
            parts: [{ text: String(h.text || "") }],
          }))
        : [];

      try {
        const geminiPromise = (async () => {
          try {
            return await ai.models.generateContent({
              model: "gemini-3.5-flash-lite",
              contents: [
                ...historyContents,
                { role: "user", parts: [{ text: userQuestion }] },
              ],
              config: {
                systemInstruction,
                temperature: 0.3,
              },
            });
          } catch {
            return await ai.models.generateContent({
              model: "gemini-3.8-flash",
              contents: [
                ...historyContents,
                { role: "user", parts: [{ text: userQuestion }] },
              ],
              config: {
                systemInstruction,
                temperature: 0.3,
              },
            });
          }
        })();

        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("GEMINI_TIMEOUT")), 8000)
        );

        const response = await Promise.race([geminiPromise, timeoutPromise]);

        if (response.text) {
          return NextResponse.json({
            success: true,
            reply: response.text,
            mode: "gemini",
          });
        }
      } catch (geminiErr) {
        console.warn("Gemini API fallback triggered:", geminiErr instanceof Error ? geminiErr.message : geminiErr);
      }
    }

    // 3. Fallback mode when GEMINI_API_KEY is not set yet (Natural CSKH responses from approved DB)
    const q = userQuestion.toLowerCase();
    const publicRules = aiRules.filter((r) => r.category !== "POLICY");

    let fallbackReply = "";

    if (q.includes("thông quan") || q.includes("hải quan") || q.includes("customs") || q.includes("cfs")) {
      fallbackReply =
        lang === "vi"
          ? `Dạ có ạ! Cảng SP-ITC hiện có đầy đủ hệ thống **Kho CFS & Kho Ngoại quan** tiêu chuẩn quốc tế, đồng thời hỗ trợ **thủ tục Hải quan và thanh lý tự động 24/7** ngay tại cảng (qua hệ thống e-Port).\n\nĐể được tư vấn quy trình thông quan chi tiết cho lô hàng kho CFS và nhận báo giá, Quý khách vui lòng gọi trực tiếp Hotline CSKH 24/7: **${companyInfo.hotline || "(+84) 944 685 050"}** hoặc để lại thông tin tại Form Phản ánh/Yêu cầu dịch vụ ngay trên trang web để Phòng Thương vụ liên hệ lại ngay ạ!`
          : `Yes! SP-ITC operates international-standard **CFS & Bonded Warehouses** along with **24/7 automated customs clearance** via e-Port.\n\nFor detailed customs procedures and CFS tariff quotations, please contact our 24/7 Hotline at **${companyInfo.hotline || "(+84) 944 685 050"}** or submit an inquiry via the Feedback form on our website.`;
    } else if (q.includes("mã cảng") || q.includes("port code") || q.includes("địa chỉ") || q.includes("address") || q.includes("giờ")) {
      fallbackReply =
        lang === "vi"
          ? `Dạ chào Quý khách! Mã cảng quốc tế (UN/LOCODE) của Cảng Container Quốc tế SP-ITC là ${companyInfo.portCode || "VNSPITC"} ạ.\n\nCảng tọa lạc tại ${companyInfo.addressVi || "Đường 990 (Đặng Thanh Hiếu), P. Phú Hữu, TP. Thủ Đức, TP.HCM"} và tiếp nhận làm hàng liên tục 24/7 (kể cả ngày lễ và cuối tuần). Nếu cần hỗ trợ gấp tại cổng, Quý khách có thể gọi Hotline ${companyInfo.hotline || "(+84) 944 685 050"} nhé!`
          : `Hello! SP-ITC International Container Terminal's UN/LOCODE is ${companyInfo.portCode || "VNSPITC"}.\n\nWe are located at ${companyInfo.addressEn || "990 St., Phu Huu Ward, Thu Duc City, HCMC"} and operate 24/7 including holidays. For urgent assistance, please call ${companyInfo.hotline || "(+84) 944 685 050"}.`;
    } else if (q.includes("bảo trì") || q.includes("thông báo") || q.includes("notice") || q.includes("maintenance") || q.includes("tin tức")) {
      if (posts.length > 0) {
        const latest = posts[0];
        fallbackReply =
          lang === "vi"
            ? `Dạ hiện tại Cảng SP-ITC có thông tin mới nhất như sau ạ:\n\n📌 ${latest.titleVi}\n${latest.summaryVi}\n\nQuý khách có thể xem chi tiết tại mục "Tin tức & Thông báo Cảng" ngay trên trang chủ, hoặc nhắn thêm nếu cần hỗ trợ ạ!`
            : `Here is our latest update at SP-ITC:\n\n📌 ${latest.titleEn}\n${latest.summaryEn}\n\nYou can view full details in the "News & Terminal Notices" section on our homepage.`;
      }
    } else if (q.includes("dịch vụ") || q.includes("sà lan") || q.includes("kho") || q.includes("tàu") || q.includes("service") || q.includes("barge")) {
      if (services.length > 0) {
        const listText = services
          .slice(0, 4)
          .map((s) => `- ${lang === "vi" ? s.titleVi : s.titleEn}: ${lang === "vi" ? s.excerptVi : s.excerptEn}`)
          .join("\n");
        fallbackReply =
          lang === "vi"
            ? `Dạ hiện nay ITC Corp & Cảng SP-ITC đang cung cấp các dịch vụ chủ lực sau ạ:\n\n${listText}\n\nQuý khách đang quan tâm đến dịch vụ nào để em hỗ trợ kết nối bộ phận Thương vụ báo giá chi tiết cho mình ạ?`
            : `ITC Corp & SP-ITC currently provide the following core services:\n\n${listText}\n\nWhich service are you interested in? I can connect you with our Commercial team for a detailed quotation.`;
      }
    } else if (publicRules.length > 0) {
      const matched = publicRules.find(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          q.split(/\s+/).some((w) => w.length > 2 && r.content.toLowerCase().includes(w))
      );
      if (matched) {
        fallbackReply =
          lang === "vi"
            ? `Dạ về vấn đề "${matched.title}", bên em xin thông tin đến Quý khách như sau:\n\n${matched.content}`
            : `Regarding "${matched.title}", here is our official information:\n\n${matched.content}`;
      }
    }

    if (!fallbackReply) {
      fallbackReply =
        lang === "vi"
          ? `Dạ cảm ơn Quý khách đã nhắn tin cho Cảng SP-ITC! Để được tư vấn chính xác nhất về trường hợp của mình, Quý khách vui lòng liên hệ Hotline CSKH 24/7: ${companyInfo.hotline || "(+84) 944 685 050"} hoặc tra cứu nhanh tại cổng e-Port (${companyInfo.ePortUrl || "http://tracking.sp-itc.com.vn/"}) ạ.`
          : `Thank you for reaching out to SP-ITC Terminal! For accurate assistance with your inquiry, please contact our 24/7 Customer Care Hotline at ${companyInfo.hotline || "(+84) 944 685 050"} or check e-Port (${companyInfo.ePortUrl || "http://tracking.sp-itc.com.vn/"}).`;
    }

    return NextResponse.json({
      success: true,
      reply: fallbackReply,
      mode: "local_knowledge",
    });
  } catch (error) {
    console.error("POST /api/chat error:", error);
    return NextResponse.json(
      { error: "Hệ thống AI đang bận, vui lòng thử lại sau." },
      { status: 500 }
    );
  }
}
