import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { UserRole } from "@prisma/client";
import { eventBus, EventName } from "@/lib/events";
import "@/lib/events/init";

// Requires an authenticated admin session — always dynamic
export const dynamic = "force-dynamic";

/**
 * Admin processes a payout request.
 * PATCH { action: "approve" | "reject" | "paid", adminNote? }
 */
export async function PATCH(
  req: Request,
  { params }: { params: { payoutId: string } }
) {
  try {
    const session = await auth();
    const user = session?.user;

    if (!user || user.role !== UserRole.ADMIN) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { action, adminNote } = await req.json().catch(() => ({}));

    const statusMap: Record<string, string> = {
      approve: "approved",
      reject: "rejected",
      paid: "paid",
    };

    const newStatus = statusMap[action];
    if (!newStatus) {
      return new NextResponse("Invalid action", { status: 400 });
    }

    const payout = await db.payout.findUnique({
      where: { id: params.payoutId },
    });

    if (!payout) {
      return new NextResponse("Payout not found", { status: 404 });
    }

    if (payout.status === "paid" || payout.status === "rejected") {
      return new NextResponse("Payout already processed", { status: 400 });
    }

    const updated = await db.payout.update({
      where: { id: params.payoutId },
      data: {
        status: newStatus,
        adminNote: adminNote || payout.adminNote || null,
        processedBy: user.id,
        processedAt: new Date(),
      },
    });

    // Notify the teacher
    eventBus.emit(EventName.PAYOUT_PROCESSED, {
      payoutId: payout.id,
      teacherId: payout.teacherId,
      amount: payout.amount,
      status: newStatus as "approved" | "rejected" | "paid",
      adminNote: adminNote || undefined,
      timestamp: new Date(),
      triggeredBy: user.id ?? "admin",
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("[ADMIN_PAYOUTS_PATCH]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}