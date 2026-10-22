import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { UserRole } from "@prisma/client";
import { eventBus, EventName } from "@/lib/events";
import "@/lib/events/init";

// Requires an authenticated admin session — always dynamic
export const dynamic = "force-dynamic";

// Pre-publish content moderation:
// PATCH { action: "approve" }  → approve course (publishes it)
// PATCH { action: "reject", comment } → reject with feedback (course stays hidden)
export async function PATCH(
  req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const user = await currentUser();

    if (!user || user.role !== UserRole.ADMIN) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { action, comment } = await req.json().catch(() => ({}));

    if (action !== "approve" && action !== "reject") {
      return new NextResponse("Invalid action", { status: 400 });
    }

    const course = await db.course.findUnique({
      where: { id: params.courseId },
      select: { id: true, title: true, userId: true, reviewStatus: true },
    });

    if (!course) {
      return new NextResponse("Not found", { status: 404 });
    }

    const isApprove = action === "approve";

    const updatedCourse = await db.course.update({
      where: { id: params.courseId },
      data: {
        reviewStatus: isApprove ? "approved" : "rejected",
        reviewComment: isApprove ? null : comment || null,
        isPublished: isApprove, // approved courses go live immediately
        reviewedBy: user.id,
        reviewedAt: new Date(),
      },
    });

    // Notify the teacher about the review result
    eventBus.emit(EventName.COURSE_REVIEWED, {
      courseId: params.courseId,
      courseTitle: course.title,
      teacherId: course.userId,
      action: isApprove ? "approved" : "rejected",
      comment: comment || undefined,
      timestamp: new Date(),
      triggeredBy: user.id ?? "admin",
    });

    return NextResponse.json(updatedCourse);
  } catch (error) {
    console.log("[ADMIN_COURSE_REVIEW]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}