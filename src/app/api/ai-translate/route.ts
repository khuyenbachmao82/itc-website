import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { getAdminSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY chưa được cấu hình trên máy chủ." },
        { status: 500 }
      );
    }

    const { titleVi, summaryVi, contentVi } = await req.json();

    if (!titleVi && !contentVi) {
      return NextResponse.json(
        { error: "Vui lòng nhập ít nhất Tiêu đề hoặc Nội dung tiếng Việt." },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const systemInstruction = `You are a professional maritime logistics translator and editor for SP-ITC International Container Terminal and ITC Corp.
Translate and adapt the provided Vietnamese port terminal news, operational advisory, or service article into fluent, professional maritime English.
Use industry-standard maritime and shipping terminology:
- Cảng container: International Container Terminal
- Bãi container: Container Yard (CY)
- Cẩu bờ / cẩu giàn: Ship-to-Shore (STS) Crane
- Cẩu bãi: Rubber-Tyred Gantry (RTG) crane / e-RTG
- Vận tải sà lan / đường thủy: Inland Waterway Transport (IWT) / Barge Feeder
- Luồng hàng hải / mớn nước: Navigation channel / Draft
- Đóng rút hàng / lưu kho: CFS operations / Warehousing & Cargo Consolidation
- Hãng tàu: Shipping Lines / Ocean Carriers
- Thủ tục thông quan: Customs Clearance & e-Customs

Requirements:
1. Translate "titleVi" to concise, professional "titleEn".
2. If "summaryVi" is provided, translate to "summaryEn". If empty, summarize "contentVi" into 2 concise English sentences for "summaryEn".
3. Translate "contentVi" to "contentEn" keeping paragraph breaks and structure intact.
4. Output strict JSON with keys: "titleEn", "summaryEn", "contentEn".`;

    const promptText = JSON.stringify({
      titleVi: String(titleVi || "").trim(),
      summaryVi: String(summaryVi || "").trim(),
      contentVi: String(contentVi || "").trim(),
    });

    let response;
    try {
      response = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: [
          {
            role: "user",
            parts: [{ text: `Translate and summarize the following Vietnamese article data into maritime English:\n\n${promptText}` }],
          },
        ],
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          temperature: 0.2,
        },
      });
    } catch {
      // Fallback to gemini-3.8-flash if needed
      response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: [
          {
            role: "user",
            parts: [{ text: `Translate and summarize the following Vietnamese article data into maritime English:\n\n${promptText}` }],
          },
        ],
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          temperature: 0.2,
        },
      });
    }

    const rawText = response.text || "{}";
    let parsedData: { titleEn?: string; summaryEn?: string; contentEn?: string } = {};

    try {
      parsedData = JSON.parse(rawText);
    } catch {
      // In case json parsing fails, extract fields via regex or fallback
      const cleanJson = rawText.replace(/```json/g, "").replace(/```/g, "").trim();
      parsedData = JSON.parse(cleanJson);
    }

    return NextResponse.json({
      success: true,
      data: {
        titleEn: parsedData.titleEn || titleVi,
        summaryEn: parsedData.summaryEn || summaryVi || "",
        contentEn: parsedData.contentEn || contentVi,
      },
    });
  } catch (error) {
    console.error("POST /api/ai-translate error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? `AI Dịch thất bại: ${error.message}`
            : "Lỗi kết nối dịch thuật AI.",
      },
      { status: 500 }
    );
  }
}
