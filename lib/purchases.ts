import { db } from "@/lib/db";

/**
 * Revenue share configuration.
 * PLATFORM_FEE_PERCENT = percent kept by the platform (default 20%).
 * The rest (100 - fee) is owed to the teacher.
 */
export function getPlatformFeePercent(): number {
  const raw = Number(process.env.PLATFORM_FEE_PERCENT ?? "20");
  if (Number.isNaN(raw) || raw < 0 || raw > 100) return 20;
  return raw;
}

export function computeRevenueShare(amount: number, feePercent: number) {
  const platformFee = Math.round(amount * feePercent) / 100;
  const teacherEarning = Math.round((amount - platformFee) * 100) / 100;
  return { platformFee, teacherEarning };
}

/**
 * Finalize a purchase (idempotent):
 * - marks it completed
 * - records the revenue share snapshot (feePercent, platformFee, teacherEarning)
 *
 * Used by BOTH payment completion paths (Stripe webhook + complete-purchase)
 * so the split is always recorded consistently.
 */
export async function finalizePurchase(purchaseId: string) {
  const purchase = await db.purchase.findUnique({
    where: { id: purchaseId },
    include: { course: { select: { price: true, isFree: true } } },
  });

  if (!purchase) {
    return { ok: false as const, error: "Purchase not found" };
  }

  if (purchase.paymentStatus === "completed") {
    return { ok: true as const, purchase, alreadyCompleted: true };
  }

  // Amount paid: prefer recorded amount, fall back to course price
  const amount = purchase.amount ?? purchase.course?.price ?? 0;
  const feePercent = getPlatformFeePercent();
  const { platformFee, teacherEarning } = computeRevenueShare(amount, feePercent);

  const updated = await db.purchase.update({
    where: { id: purchaseId },
    data: {
      paymentStatus: "completed",
      amount,
      feePercent,
      platformFee,
      teacherEarning,
      updatedAt: new Date(),
    },
  });

  return { ok: true as const, purchase: updated, alreadyCompleted: false };
}