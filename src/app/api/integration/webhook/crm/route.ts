import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("x-webhook-secret");
    const configuredSecret = process.env.WEBHOOK_SECRET || "sp-itc-crm-webhook-secret-2026";

    if (authHeader && authHeader !== configuredSecret) {
      return NextResponse.json({ error: "Invalid webhook signature" }, { status: 403 });
    }

    const payload = await req.json();
    const { event, data } = payload;

    if (event === "FEEDBACK_STATUS_UPDATE" && data?.id && data?.status) {
      const updated = await prisma.feedback.update({
        where: { id: data.id },
        data: {
          status: data.status,
          ...(data.adminReply && { adminReply: data.adminReply }),
        },
      });
      return NextResponse.json({ success: true, processed: true, data: updated });
    }

    if (event === "VESSEL_SCHEDULE_SYNC" && Array.isArray(data)) {
      // Sync external vessel calls from ERP / TOS
      let upsertCount = 0;
      for (const item of data) {
        if (item.vesselName && item.voyageIn && item.eta && item.etd) {
          await prisma.vesselSchedule.create({
            data: {
              vesselName: String(item.vesselName),
              voyageIn: String(item.voyageIn),
              voyageOut: String(item.voyageOut || item.voyageIn),
              carrier: String(item.carrier || "General Carrier"),
              berth: String(item.berth || "Cầu bến B1"),
              eta: new Date(item.eta),
              etd: new Date(item.etd),
              closingTime: item.closingTime ? new Date(item.closingTime) : null,
              status: item.status || "SCHEDULED",
            },
          });
          upsertCount++;
        }
      }
      return NextResponse.json({ success: true, syncedCount: upsertCount });
    }

    return NextResponse.json({
      success: true,
      received: true,
      message: "Webhook event received and recorded.",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("POST /api/integration/webhook/crm error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
