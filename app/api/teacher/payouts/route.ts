import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { eventBus, EventName } from "@/lib/events";
import "@/lib/events/init";

// Requires an authenticated session — always dynamic
export const dynamic = "force-dynamic";

/**
 * Teacher payouts (revenue share flow):
 * 1. Student pays platform (Stripe) → purchase recorded with teacherEarning
 * 2. Teacher requests payout of accumulated earnings
 * 3. Admin approves / marks paid / rejects
 *
 * GET  → available balance + payout history
 * POST → create a payout request
 */

async function getTeacherBalance(userId: string) {
  // Sum of teacher share from completed purchases across all teacher's courses
  const courses = await db.course.findMany({
    where: { userId },
    select: {
      purchases: {
        where: { paymentStatus: "completed" },
        select: { amount: true, teacherEarning: true },
      },
    },
  });

  const totalEarned = courses.reduce((sum, course) => {
    return (
      sum +
      course.purchases.reduce(
        (s, p) => s + (p.teacherEarning ?? p.amount ?? 0),
        0,
      )
    );
  }, 0);

  // Payouts that reduce the balance (all except rejected)
  const payouts = await db.payout.findMany({
    where: {
      teacherId: userId,
      status: { in: ["pending", "approved", "paid"] },
    },
    select: { amount: true, status: true },
  });

  const totalPaidOut = payouts
    .filter((p) => p.status === "paid")
    .reduce((s, p) => s + p.amount, 0);
  const totalPending = payouts
    .filter((p) => p.status !== "paid")
    .reduce((s, p) => s + p.amount, 0);

  const availableBalance = Math.round((totalEarned - totalPaidOut - totalPending) * 100) / 100;

  return { totalEarned, totalPaidOut, totalPending, availableBalance };
}

export async function GET() {
  try {
    const session = await auth();
    const userId = session?.user?.id;

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const balance = await getTeacherBalance(userId);

    const payouts = await db.payout.findMany({
      where: { teacherId: userId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ ...balance, payouts });
  } catch (error) {
    console.error("[TEACHER_PAYOUTS_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    const userId = session?.user?.id;

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { amount, bankInfo, note } = await req.json();

    const payoutAmount = Number(amount);
    if (!payoutAmount || Number.isNaN(payoutAmount) || payoutAmount <= 0) {
      return new NextResponse("Invalid amount", { status: 400 });
    }

    const balance = await getTeacherBalance(userId);
    if (payoutAmount > balance.availableBalance) {
      return new NextResponse("Amount exceeds available balance", { status: 400 });
    }

    // Minimum payout threshold to avoid micro-transactions
    const MIN_PAYOUT = 10;
    if (payoutAmount < MIN_PAYOUT) {
      return new NextResponse(`Minimum payout is ${MIN_PAYOUT}`, { status: 400 });
    }

    const user = await db.user.findUnique({
      where: { id: userId },
      select: { name: true },
    });

    const payout = await db.payout.create({
      data: {
        teacherId: userId,
        amount: payoutAmount,
        status: "pending",
        bankInfo: bankInfo || undefined,
        note: note || undefined,
      },
    });

    // Notify admins about the new payout request
    eventBus.emit(EventName.PAYOUT_REQUESTED, {
      payoutId: payout.id,
      teacherId: userId,
      teacherName: user?.name || "Teacher",
      amount: payoutAmount,
      timestamp: new Date(),
      triggeredBy: userId,
    });

    return NextResponse.json(payout);
  } catch (error) {
    console.error("[TEACHER_PAYOUTS_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}