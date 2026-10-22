import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { eventBus, EventName } from "@/lib/events";
import "@/lib/events/init";

export async function PATCH(
  req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const user = await currentUser();
    let userId = user?.id ?? "";

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const course = await db.course.findUnique({
      where: {
        id: params.courseId,
        userId,
      },
      include: {
        chapters: {
          include: {
          }
        }
      }
    });

    if (!course) {
      return new NextResponse("Not found", { status: 404 });
    }

    const hasPublishedChapter = course.chapters.some((chapter) => chapter.isPublished);

    if (!course.title || !course.description || !course.imageUrl || !course.categoryId || !hasPublishedChapter ) {
      return new NextResponse("Missing required fields", { status: 401 });
    }

    // Course already approved by admin → teacher can publish/unpublish freely
    if (course.reviewStatus === "approved") {
      const publishedCourse = await db.course.update({
        where: {
          id: params.courseId,
          userId,
        },
        data: {
          isPublished: true,
        }
      });

      return NextResponse.json(publishedCourse);
    }

    // Otherwise → pre-publish moderation: submit for admin review
    // (course stays hidden until an admin approves it)
    const submittedCourse = await db.course.update({
      where: {
        id: params.courseId,
        userId,
      },
      data: {
        reviewStatus: "pending",
        reviewComment: null,
        isPublished: false,
      }
    });

    // Notify all admins that a new course is awaiting review
    const teacher = await db.user.findUnique({
      where: { id: userId },
      select: { name: true },
    });
    eventBus.emit(EventName.COURSE_SUBMITTED_FOR_REVIEW, {
      courseId: params.courseId,
      courseTitle: course.title,
      teacherId: userId,
      teacherName: teacher?.name || "Teacher",
      timestamp: new Date(),
      triggeredBy: userId,
    });

    return NextResponse.json({ ...submittedCourse, submittedForReview: true });
  } catch (error) {
    console.log("[COURSE_ID_PUBLISH]", error);
    return new NextResponse("Internal Error", { status: 500 });
  } 
}