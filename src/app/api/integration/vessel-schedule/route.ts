import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const carrier = searchParams.get("carrier");
    const status = searchParams.get("status");

    const where: Record<string, unknown> = {};
    if (carrier) {
      where.carrier = { contains: carrier };
    }
    if (status) {
      where.status = status;
    }

    const schedules = await prisma.vesselSchedule.findMany({
      where,
      orderBy: { eta: "asc" },
    });

    return NextResponse.json({
      success: true,
      count: schedules.length,
      data: schedules,
    });
  } catch (error) {
    console.error("GET /api/integration/vessel-schedule error:", error);
    return NextResponse.json(
      { error: "Không thể tải lịch tàu cập cảng." },
      { status: 500 }
    );
  }
}
