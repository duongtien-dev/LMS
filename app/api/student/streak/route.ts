import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

/**
 * GET /api/student/streak
 * Returns the current user's learning streak data.
 */
export async function GET() {
  try {
    const user = await currentUser();
    if (!user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const streak = await db.learningStreak.findUnique({
      where: { userId: user.id },
    });

    // Get course-level progress for additional context
    const purchases = await db.purchase.findMany({
      where: { userId: user.id, paymentStatus: "completed" },
      select: { courseId: true },
    });

    const courseIds = purchases.map((p) => p.courseId);

    // Get total time spent across all chapters
    const totalTimeResult = await db.userProgress.aggregate({
      where: {
        userId: user.id,
        chapter: { courseId: { in: courseIds } },
      },
      _sum: { timeSpentSeconds: true },
    });

    // Get this week's activity (last 7 days)
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const weeklyActivity = await db.userProgress.findMany({
      where: {
        userId: user.id,
        updatedAt: { gte: weekAgo },
        chapter: { courseId: { in: courseIds } },
      },
      select: {
        updatedAt: true,
        chapter: {
          select: {
            title: true,
            course: { select: { title: true } },
          },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    // Build weekly activity map (day -> has activity)
    const weeklyDays: Array<{ date: string; active: boolean }> = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];
      const hasActivity = weeklyActivity.some((a) => {
        const activityDate = new Date(a.updatedAt).toISOString().split("T")[0];
        return activityDate === dateStr;
      });
      weeklyDays.push({ date: dateStr, active: hasActivity });
    }

    return NextResponse.json({
      currentStreak: streak?.currentStreak || 0,
      longestStreak: streak?.longestStreak || 0,
      totalActiveDays: streak?.totalActiveDays || 0,
      lastActiveDate: streak?.lastActiveDate || null,
      totalTimeSpentSeconds: totalTimeResult._sum.timeSpentSeconds || 0,
      weeklyActivity: weeklyDays,
    });
  } catch (error) {
    console.error("[STUDENT_STREAK]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
