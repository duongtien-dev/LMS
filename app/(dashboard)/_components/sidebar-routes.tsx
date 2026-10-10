"use client";

import {
  BarChart,
  Bell,
  Compass,
  Heart,
  Layout,
  List,
  LayoutDashboard,
  ListChecks,
  FileQuestion,
  ClipboardList,
  Award,
  Video,
  FileText,
  Users,
  BookOpen,
  Clock,
  Star,
  TrendingUp,
  MessageSquare,
  User,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

import { SidebarItem } from "./sidebar-item";
import { useEffect, useMemo, useState } from "react";

export const SidebarRoutes = () => {
  const t = useTranslations("dashboard.sidebar");
  const pathname = usePathname();
  const [teacherCourseId, setTeacherCourseId] = useState<string | null>(null);
  const [studentCourseId, setStudentCourseId] = useState<string | null>(null);

  useEffect(() => {
    // Extract courseId from pathname for teacher
    const teacherMatch = pathname?.match(/\/teacher\/courses\/([^\/]+)/);
    if (teacherMatch && teacherMatch[1] && teacherMatch[1] !== "create") {
      setTeacherCourseId(teacherMatch[1]);
    } else {
      setTeacherCourseId(null);
    }

    // Extract courseId from pathname for student
    const studentMatch = pathname?.match(/\/courses\/([^\/]+)/);
    if (studentMatch && studentMatch[1] && !pathname?.includes("/teacher")) {
      setStudentCourseId(studentMatch[1]);
    } else {
      setStudentCourseId(null);
    }
  }, [pathname]);

  const studentRoutes = useMemo(
    () => [
      {
        icon: Layout,
        label: t("dashboard"),
        href: "/student/dashboard",
      },
      {
        icon: BookOpen,
        label: t("my_courses"),
        href: "/dashboard/my-courses",
      },
      {
        icon: Compass,
        label: t("browse_courses"),
        href: "/browse",
      },
      {
        icon: BarChart,
        label: t("analytics"),
        href: "/student/analytics",
      },
      {
        icon: Award,
        label: t("certificates"),
        href: "/dashboard/certificates",
      },
      {
        icon: Heart,
        label: t("favorites"),
        href: "/collections/favorites",
      },
      {
        icon: Clock,
        label: t("watch_later"),
        href: "/collections/watch-later",
      },
      {
        icon: TrendingUp,
        label: t("my_progress"),
        href: "/dashboard/progress",
      },
      {
        icon: FileText,
        label: t("my_notes"),
        href: "/dashboard/my-notes",
      },
      {
        icon: MessageSquare,
        label: t("messages"),
        href: "/dashboard/messages",
      },
      {
        icon: User,
        label: t("profile"),
        href: "/profile",
      },
    ],
    [t]
  );

  const teacherRoutes = useMemo(
    () => [
      {
        icon: Layout,
        label: t("dashboard"),
        href: "/teacher/dashboard",
      },
      {
        icon: List,
        label: t("courses"),
        href: "/teacher/courses",
      },
      {
        icon: BarChart,
        label: t("analytics"),
        href: "/teacher/analytics",
      },
      {
        icon: Bell,
        label: t("announcements"),
        href: "/teacher/announcements",
      },
      {
        icon: MessageSquare,
        label: t("messages"),
        href: "/dashboard/messages",
      },
      {
        icon: User,
        label: t("profile"),
        href: "/profile",
      },
    ],
    [t]
  );

  const getTeacherCourseRoutes = (courseId: string) => [
    {
      icon: LayoutDashboard,
      label: t("course_setup"),
      href: `/teacher/courses/${courseId}`,
    },
    {
      icon: ListChecks,
      label: t("chapters"),
      href: `/teacher/courses/${courseId}/chapters`,
    },
    {
      icon: FileQuestion,
      label: t("quizzes"),
      href: `/teacher/courses/${courseId}/quizzes`,
    },
    {
      icon: ClipboardList,
      label: t("assignments"),
      href: `/teacher/courses/${courseId}/assignments`,
    },
    {
      icon: Award,
      label: t("final_exams"),
      href: `/teacher/courses/${courseId}/final-exams`,
    },
    {
      icon: Award,
      label: t("certificates"),
      href: `/teacher/courses/${courseId}/certificates`,
    },
    {
      icon: Video,
      label: t("live_sessions"),
      href: `/teacher/courses/${courseId}/live-sessions`,
    },
    {
      icon: FileText,
      label: t("resources"),
      href: `/teacher/courses/${courseId}/resources`,
    },
    {
      icon: Users,
      label: t("students"),
      href: `/teacher/courses/${courseId}/students`,
    },
    {
      icon: BarChart,
      label: t("analytics"),
      href: `/teacher/courses/${courseId}/analytics`,
    },
  ];

  const getStudentCourseRoutes = (courseId: string) => [
    {
      icon: BookOpen,
      label: t("course_overview"),
      href: `/courses/${courseId}`,
    },
    {
      icon: ListChecks,
      label: t("course_content"),
      href: `/courses/${courseId}#chapters`,
    },
    {
      icon: ClipboardList,
      label: t("assignments"),
      href: `/courses/${courseId}/assignments`,
    },
    {
      icon: FileQuestion,
      label: t("quizzes"),
      href: `/courses/${courseId}/quizzes`,
    },
    {
      icon: FileText,
      label: t("notes"),
      href: `/courses/${courseId}/notes`,
    },
    {
      icon: Award,
      label: t("certificate"),
      href: `/courses/${courseId}/certificate`,
    },
    {
      icon: Video,
      label: t("live_classes"),
      href: `/courses/${courseId}/live`,
    },
    {
      icon: MessageSquare,
      label: t("announcements"),
      href: `/courses/${courseId}/announcements`,
    },
    {
      icon: TrendingUp,
      label: t("my_progress"),
      href: `/courses/${courseId}/progress`,
    },
    {
      icon: Star,
      label: t("rate_course"),
      href: `/courses/${courseId}/rating`,
    },
  ];

  const isTeacherPage = pathname?.includes("/teacher");

  // Determine which routes to show
  let routes = isTeacherPage ? teacherRoutes : studentRoutes;

  // If teacher is viewing a specific course
  if (
    teacherCourseId &&
    pathname?.includes(`/teacher/courses/${teacherCourseId}`)
  ) {
    routes = [...teacherRoutes, ...getTeacherCourseRoutes(teacherCourseId)];
  }

  // If student is viewing a specific course
  if (studentCourseId && pathname?.includes(`/courses/${studentCourseId}`)) {
    routes = [...studentRoutes, ...getStudentCourseRoutes(studentCourseId)];
  }

  return (
    <div className="flex flex-col w-full">
      {routes.map((route: any) =>
        route.isHeader ? (
          <div
            key={route.href}
            className="px-3 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-4"
          >
            {route.label}
          </div>
        ) : (
          <SidebarItem
            key={route.href}
            icon={route.icon}
            label={route.label}
            href={route.href}
          />
        )
      )}
    </div>
  );
};
