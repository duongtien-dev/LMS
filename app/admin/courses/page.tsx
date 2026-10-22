import { redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import Link from "next/link";

import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getTranslations } from "next-intl/server";
import { AdminCourseActions } from "./_components/admin-course-actions";

const STATUS_TABS = ["all", "pending", "approved", "rejected"] as const;
type StatusTab = (typeof STATUS_TABS)[number];

const AdminCoursesPage = async ({
  searchParams,
}: {
  searchParams?: { status?: string };
}) => {
  const t = await getTranslations("admin.courses_page");
  const user = await currentUser();

  if (!user) {
    return redirect("/auth");
  }

  if (user.role !== UserRole.ADMIN) {
    return redirect("/dashboard");
  }

  const activeTab: StatusTab = STATUS_TABS.includes(searchParams?.status as StatusTab)
    ? (searchParams!.status as StatusTab)
    : "all";

  const courses = await db.course.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      user: {
        select: {
          name: true,
          email: true,
        },
      },
    },
  });

  // Filter by review status (legacy courses may have null → treat as approved if published)
  const filteredCourses = courses.filter((course) => {
    const reviewStatus = course.reviewStatus ?? (course.isPublished ? "approved" : "draft");
    if (activeTab === "all") return true;
    return reviewStatus === activeTab;
  });

  const pendingCount = courses.filter((c) => c.reviewStatus === "pending").length;

  const statusBadge = (course: { isPublished: boolean; reviewStatus: string | null }) => {
    const reviewStatus = course.reviewStatus ?? (course.isPublished ? "approved" : "draft");
    switch (reviewStatus) {
      case "pending":
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">{t("status_pending")}</Badge>;
      case "approved":
        return course.isPublished
          ? <Badge variant="secondary" className="bg-green-100 text-green-800">{t("status_approved")}</Badge>
          : <Badge variant="outline">{t("status_unpublished")}</Badge>;
      case "rejected":
        return <Badge variant="destructive" className="bg-red-100 text-red-800">{t("status_rejected")}</Badge>;
      default:
        return <Badge variant="outline">{t("status_draft")}</Badge>;
    }
  };

  return (
    <div className="p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{t("title")}</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Review status filter tabs */}
          <div className="flex flex-wrap gap-2 mb-4">
            {STATUS_TABS.map((tab) => (
              <Link
                key={tab}
                href={`/admin/courses${tab === "all" ? "" : `?status=${tab}`}`}
                className={`px-3 py-1.5 rounded-md text-sm border transition-colors ${
                  activeTab === tab
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background hover:bg-muted"
                }`}
              >
                {tab === "all" && t("filter_all")}
                {tab === "pending" && `${t("filter_pending")} (${pendingCount})`}
                {tab === "approved" && t("filter_approved")}
                {tab === "rejected" && t("filter_rejected")}
              </Link>
            ))}
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("col_title")}</TableHead>
                <TableHead>{t("col_instructor")}</TableHead>
                <TableHead>{t("col_published")}</TableHead>
                <TableHead>{t("col_review_status")}</TableHead>
                <TableHead>{t("col_actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCourses.map((course) => (
                <TableRow key={course.id}>
                  <TableCell>{course.title}</TableCell>
                  <TableCell>
                    {course.user?.name || course.user?.email || "-"}
                  </TableCell>
                  <TableCell>{course.isPublished ? t("yes") : t("no")}</TableCell>
                  <TableCell>{statusBadge(course)}</TableCell>
                  <TableCell>
                    <AdminCourseActions
                      courseId={course.id}
                      isPublished={course.isPublished}
                      reviewStatus={course.reviewStatus}
                    />
                  </TableCell>
                </TableRow>
              ))}
              {filteredCourses.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    {t("no_courses")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminCoursesPage;