"use client";

import { useTranslations } from "next-intl";
import { StudentCourseNavbar } from "@/components/courses/student-course-navbar";
import { UniversalNotes } from "@/components/notes/universal-notes";

const CourseNotesPage = ({ params }: { params: { courseId: string } }) => {
  const t = useTranslations("course.notes");

  return (
    <>
      <StudentCourseNavbar courseId={params.courseId} />
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold">{t("my_notes")}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {t("personal_notes")}
          </p>
        </div>

        <UniversalNotes
          courseId={params.courseId}
          context="GENERAL"
          className="mt-2"
        />
      </div>
    </>
  );
};

export default CourseNotesPage;
