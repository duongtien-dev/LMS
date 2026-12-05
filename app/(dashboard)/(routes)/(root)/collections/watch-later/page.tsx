"use client";
import { useRouter } from "next/navigation";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useEffect, useState } from "react";
import { Category, Chapter, Course } from "@prisma/client";
import { CoursesList } from "@/app/(dashboard)/_components/course-list";

type CourseWithProgress = Course & {
  category: Category;
  chapters: Chapter[];
  progress: number | null;
};

type Courses =  CourseWithProgress[];

import { useTranslations } from "next-intl";

const CollectionWatchListPage = () => {
    const t = useTranslations("dashboard.collections");
    const user = useCurrentUser();

  const router = useRouter();
  const [watchlistCourses, setwatchlistCourses] = useState<Courses>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      router.replace("/");
      return;
    }
    const fetchCourses = async () => {
      try {
        const response = await fetch(`/api/user/watch-later?userId=${user.id}`);
        if (!response.ok) throw new Error("Failed to fetch");
        const data = await response.json();
        setwatchlistCourses(Array.isArray(data.watchLaterCourses) ? data.watchLaterCourses : []);
      } catch (error) {
        console.log(error);
        setwatchlistCourses([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, [user, router]);


  if (loading) {
    return <div>{t("loading")}</div>;
  }
  return (
    <>
     
        <CoursesList items={watchlistCourses} />
    </>
  );
};

export default CollectionWatchListPage;
