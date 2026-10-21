import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { eventBus, EventName } from "@/lib/events";
import "@/lib/events/init";

export const dynamic = "force-dynamic";

/**
 * POST /api/courses/[courseId]/chapters/[chapterId]/start
 * Called when a student opens/starts a chapter.
 * - Emits CHAPTER_STARTED event
 * - Updates lastAccessedAt and firstAccessedAt
 * - Updates learning streak
 */
export async function POST(
  req: Request,
  { params }: { params: { courseId: string; chapterId: string } }
) {
  try {
    const user = await currentUser();
    if (!user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { courseId, chapterId } = params;
    const now = new Date();

    // Get chapter and course info
    const chapter = await db.chapter.findUnique({
      where: { id: chapterId },
      select: { title: true, course: { select: { title: true } } },
    });

    if (!chapter) {
      return new NextResponse("Chapter not found", { status: 404 });
    }

    // Update or create UserProgress with access timestamps
    const existingProgress = await db.userProgress.findUnique({
      where: { userId_chapterId: { userId: user.id, chapterId } },
    });

    await db.userProgress.upsert({
      where: { userId_chapterId: { userId: user.id, chapterId } },
      update: {
        lastAccessedAt: now,
        // Only set firstAccessedAt if not already set
        ...(existingProgress?.firstAccessedAt ? {} : { firstAccessedAt: now }),
      },
      create: {
        userId: user.id,
        chapterId,
        firstAccessedAt: now,
        lastAccessedAt: now,
      },
    });

    // Update learning streak
    await updateLearningStreak(user.id, now);

    // Emit CHAPTER_STARTED event (only if this is the first time accessing)
    if (!existingProgress?.firstAccessedAt) {
      try {
        await eventBus.emit(EventName.CHAPTER_STARTED, {
          courseId,
          courseTitle: chapter.course.title,
          chapterId,
          chapterTitle: chapter.title,
          studentId: user.id,
          studentName: user.name || "Student",
          timestamp: now,
          triggeredBy: user.id,
        });
      } catch (emitError) {
        console.error("[CHAPTER_START] Failed to emit event:", emitError);
        // Don't fail the request if event emission fails
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[CHAPTER_START]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

/**
 * Update the user's learning streak.
 * - If last active was today: do nothing
 * - If last active was yesterday: increment streak
 * - If last active was older: reset streak to 1
 */
async function updateLearningStreak(userId: string, now: Date) {
  try {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);

    const streak = await db.learningStreak.findUnique({
      where: { userId },
    });

    if (!streak) {
      // First time - create streak record
      await db.learningStreak.create({
        data: {
          userId,
          currentStreak: 1,
          longestStreak: 1,
          lastActiveDate: today,
          totalActiveDays: 1,
        },
      });
      return;
    }

    const lastActive = streak.lastActiveDate
      ? new Date(streak.lastActiveDate.getFullYear(), streak.lastActiveDate.getMonth(), streak.lastActiveDate.getDate())
      : null;

    if (lastActive?.getTime() === today.getTime()) {
      // Already active today - no change needed
      return;
    }

    let newStreak: number;
    if (lastActive?.getTime() === yesterday.getTime()) {
      // Consecutive day - increment
      newStreak = streak.currentStreak + 1;
    } else {
      // Streak broken - reset
      newStreak = 1;
    }

    await db.learningStreak.update({
      where: { userId },
      data: {
        currentStreak: newStreak,
        longestStreak: Math.max(newStreak, streak.longestStreak),
        lastActiveDate: today,
        totalActiveDays: streak.totalActiveDays + 1,
      },
    });
  } catch (error) {
    console.error("[LEARNING_STREAK] Failed to update streak:", error);
  }
}
