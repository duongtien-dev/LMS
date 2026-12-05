import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { CoursesList } from "@/components/courses/courses-list";
import { getProgress } from "@/actions/Courses/get-progress";

import { getTranslations } from "next-intl/server";

const MyCoursesPage = async () => {
  const t = await getTranslations("dashboard.my_courses");
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return redirect("/");
  }

  const purchases = await db.purchase.findMany({
    where: {
      userId: userId,
      paymentStatus: "completed",
    },
    select: {
      course: {
        include: {
          category: true,
          chapters: {
            where: {
              isPublished: true,
            },
            select: {
              id: true,
            },
          },
          // Include teacher/instructor info
          user: {
            select: {
              id: true,
              name: true,
              image: true,
              headline: true,
            },
          },
          // Include course ratings
          ratings: {
            select: {
              rating: true,
            },
          },
        },
      },
    },
  });

  const courses = await Promise.all(
    purchases.map(async (purchase) => {
      const progress = await getProgress(userId, purchase.course.id);
      return {
        ...purchase.course,
        progress: progress.progressPercentage,
      };
    }),
  );

  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-2xl font-bold">{t("title")}</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {t("subtitle")}
        </p>
      </div>
      <CoursesList items={courses} />
    </div>
  );
};

export default MyCoursesPage;
