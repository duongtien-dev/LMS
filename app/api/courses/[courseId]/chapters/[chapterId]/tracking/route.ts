import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

/**
 * PATCH /api/courses/[courseId]/chapters/[chapterId]/tracking
 * Called periodically (every 30s) from the frontend to track time spent.
 * Body: { timeSpentSeconds: number }
 */
export async function PATCH(
  req: Request,
  { params }: { params: { courseId: string; chapterId: string } }
) {
  try {
    const user = await currentUser();
    if (!user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { timeSpentSeconds } = await req.json();

    if (typeof timeSpentSeconds !== "number" || timeSpentSeconds <= 0) {
      return new NextResponse("Invalid timeSpentSeconds", { status: 400 });
    }

    // Cap the increment to prevent abuse (max 60s per call)
    const cappedSeconds = Math.min(timeSpentSeconds, 60);

    // Update the UserProgress with time spent
    await db.userProgress.upsert({
      where: {
        userId_chapterId: {
          userId: user.id,
          chapterId: params.chapterId,
        },
      },
      update: {
        timeSpentSeconds: { increment: cappedSeconds },
        lastAccessedAt: new Date(),
      },
      create: {
        userId: user.id,
        chapterId: params.chapterId,
        timeSpentSeconds: cappedSeconds,
        lastAccessedAt: new Date(),
        firstAccessedAt: new Date(),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[CHAPTER_TRACKING]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

/**
 * GET /api/courses/[courseId]/chapters/[chapterId]/tracking
 * Returns the current tracking data for a chapter.
 */
export async function GET(
  req: Request,
  { params }: { params: { courseId: string; chapterId: string } }
) {
  try {
    const user = await currentUser();
    if (!user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const progress = await db.userProgress.findUnique({
      where: {
        userId_chapterId: {
          userId: user.id,
          chapterId: params.chapterId,
        },
      },
      select: {
        timeSpentSeconds: true,
        lastAccessedAt: true,
        firstAccessedAt: true,
        isCompleted: true,
      },
    });

    return NextResponse.json(progress || {
      timeSpentSeconds: 0,
      lastAccessedAt: null,
      firstAccessedAt: null,
      isCompleted: false,
    });
  } catch (error) {
    console.error("[CHAPTER_TRACKING_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
