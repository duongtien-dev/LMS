import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

/**
 * GET /api/teacher/analytics/inactive-students
 * Returns students who haven't studied for a configurable number of days.
 * Query params:
 *   - courseId: filter by specific course (optional)
 *   - days: number of days of inactivity threshold (default: 3)
 */
export async function GET(req: Request) {
  try {
    const user = await currentUser();
    if (!user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get("courseId");
    const daysThreshold = parseInt(searchParams.get("days") || "3", 10);

    const now = new Date();
    const cutoffDate = new Date(now.getTime() - daysThreshold * 24 * 60 * 60 * 1000);

    // Get courses taught by this teacher
    const teacherCourses = await db.course.findMany({
      where: {
        userId: user.id,
        ...(courseId ? { id: courseId } : {}),
      },
      select: { id: true, title: true },
    });

    const courseIds = teacherCourses.map((c) => c.id);
    if (courseIds.length === 0) {
      return NextResponse.json({ inactiveStudents: [], summary: { total: 0 } });
    }

    // Get all enrolled students across teacher's courses
    const purchases = await db.purchase.findMany({
      where: {
        courseId: { in: courseIds },
        paymentStatus: "completed",
      },
      select: {
        userId: true,
        courseId: true,
        course: { select: { title: true } },
      },
    });

    // Group by student
    const studentMap = new Map<string, { userId: string; courses: string[]; lastActive: Date | null }>();

    for (const purchase of purchases) {
      if (!studentMap.has(purchase.userId)) {
        studentMap.set(purchase.userId, {
          userId: purchase.userId,
          courses: [],
          lastActive: null,
        });
      }
      studentMap.get(purchase.userId)!.courses.push(purchase.courseId);
    }

    // Get last activity for each student
    const userIds = Array.from(studentMap.keys());
    const lastActivities = await db.userProgress.findMany({
      where: {
        userId: { in: userIds },
        chapter: { courseId: { in: courseIds } },
      },
      select: {
        userId: true,
        updatedAt: true,
        lastAccessedAt: true,
      },
      orderBy: { updatedAt: "desc" },
    });

    // Map last activity per student
    const lastActivityMap = new Map<string, Date>();
    for (const activity of lastActivities) {
      const activityDate = activity.lastAccessedAt || activity.updatedAt;
      const existing = lastActivityMap.get(activity.userId);
      if (!existing || activityDate > existing) {
        lastActivityMap.set(activity.userId, activityDate);
      }
    }

    // Find inactive students
    const inactiveStudents: Array<{
      userId: string;
      name: string;
      email: string;
      image: string | null;
      courses: string[];
      courseTitles: string[];
      lastActiveAt: Date | null;
      daysInactive: number;
    }> = [];

    for (const [studentId, data] of studentMap.entries()) {
      const lastActive = lastActivityMap.get(studentId) || null;
      const daysInactive = lastActive
        ? Math.floor((now.getTime() - lastActive.getTime()) / (24 * 60 * 60 * 1000))
        : -1; // -1 means never active

      if (daysInactive === -1 || (lastActive && lastActive < cutoffDate)) {
        inactiveStudents.push({
          userId: studentId,
          name: "", // Will be filled below
          email: "",
          image: null,
          courses: data.courses,
          courseTitles: data.courses.map((cid) => {
            const course = teacherCourses.find((c) => c.id === cid);
            return course?.title || "Unknown";
          }),
          lastActiveAt: lastActive,
          daysInactive,
        });
      }
    }

    // Fetch user details for inactive students
    if (inactiveStudents.length > 0) {
      const inactiveUserIds = inactiveStudents.map((s) => s.userId);
      const users = await db.user.findMany({
        where: { id: { in: inactiveUserIds } },
        select: { id: true, name: true, email: true, image: true },
      });

      const userMap = new Map(users.map((u) => [u.id, u]));
      for (const student of inactiveStudents) {
        const userData = userMap.get(student.userId);
        if (userData) {
          student.name = userData.name || "Unknown";
          student.email = userData.email || "";
          student.image = userData.image;
        }
      }
    }

    // Sort by most inactive first
    inactiveStudents.sort((a, b) => {
      if (a.daysInactive === -1) return -1;
      if (b.daysInactive === -1) return 1;
      return b.daysInactive - a.daysInactive;
    });

    return NextResponse.json({
      inactiveStudents,
      summary: {
        total: inactiveStudents.length,
        neverActive: inactiveStudents.filter((s) => s.daysInactive === -1).length,
        threshold: daysThreshold,
      },
    });
  } catch (error) {
    console.error("[INACTIVE_STUDENTS]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
