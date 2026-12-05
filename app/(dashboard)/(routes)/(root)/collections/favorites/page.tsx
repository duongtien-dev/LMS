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

type Courses = CourseWithProgress[];

import { useTranslations } from "next-intl";

const CollectionFavoritePage = () => {
  const t = useTranslations("dashboard.collections");
  const user = useCurrentUser();

  const router = useRouter();
  const [favoriteCourses, setfavoriteCourses] = useState<Courses>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      router.replace("/");
      return;
    }
    const fetchCourses = async () => {
      try {
        const response = await fetch(`/api/user/favorite?userId=${user.id}`);
        if (!response.ok) throw new Error("Failed to fetch");
        const data = await response.json();
        setfavoriteCourses(Array.isArray(data.favoriteCourses) ? data.favoriteCourses : []);
      } catch (error) {
        console.log(error);
        setfavoriteCourses([]);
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
      <CoursesList items={favoriteCourses} />
    </>
  );
};

export default CollectionFavoritePage;
