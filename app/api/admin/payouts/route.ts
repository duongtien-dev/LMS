import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { UserRole } from "@prisma/client";

// Requires an authenticated admin session — always dynamic
export const dynamic = "force-dynamic";

// Admin: list all payout requests (optionally filter by ?status=pending|approved|paid|rejected)
export async function GET(req: Request) {
  try {
    const session = await auth();
    const user = session?.user;

    if (!user || user.role !== UserRole.ADMIN) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");

    const payouts = await db.payout.findMany({
      where: status ? { status } : undefined,
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    // Attach teacher info
    const teacherIds = [...new Set(payouts.map((p) => p.teacherId))];
    const teachers = await db.user.findMany({
      where: { id: { in: teacherIds } },
      select: { id: true, name: true, email: true },
    });
    const teacherMap = new Map(teachers.map((t) => [t.id, t]));

    const items = payouts.map((p) => ({
      ...p,
      teacher: teacherMap.get(p.teacherId) || null,
    }));

    return NextResponse.json({ payouts: items });
  } catch (error) {
    console.error("[ADMIN_PAYOUTS_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}