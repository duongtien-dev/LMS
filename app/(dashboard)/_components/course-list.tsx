"use client";

import { CourseCard } from "@/components/courses/course-card";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { CourseWithProgressWithCategory } from "@/types/course";
import { useTranslations } from "next-intl";

interface CoursesListProps {
  items: CourseWithProgressWithCategory[];
}

export const CoursesList = ({ items }: CoursesListProps) => {
  const t = useTranslations("dashboard.dashboard_home");
  const path = usePathname();
  const isCollectionPage = path.includes("collection");
  const isInstructorPage = path.includes("instructors");
  return (
    <>
      <div
        className={cn(
          "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5",
          (isCollectionPage || isInstructorPage) && "2xl:grid-cols-4",
        )}
      >
        {items.map((item) => {
          // Calculate average rating
          const averageRating =
            item.ratings && item.ratings.length > 0
              ? item.ratings.reduce((sum, r) => sum + r.rating, 0) /
                item.ratings.length
              : 0;

          return (
            <CourseCard
              key={item.id}
              id={item.id}
              title={item.title}
              imageUrl={item.imageUrl!}
              chaptersLength={item.chapters.length}
              progress={item.progress}
              category={item?.category?.name!}
              teacherId={item.user?.id || undefined}
              teacherName={item.user?.name || undefined}
              teacherImage={item.user?.image || undefined}
              averageRating={averageRating}
              totalRatings={item.ratings?.length || 0}
              price={item.price}
              isFree={item.isFree}
            />
          );
        })}
      </div>

      {items.length === 0 && (
        <div className="text-center text-sm text-muted-foreground mt-10">
          {t("no_courses_found")}
        </div>
      )}
    </>
  );
};

