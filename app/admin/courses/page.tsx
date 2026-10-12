import { redirect } from "next/navigation";
import { UserRole } from "@prisma/client";

import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";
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

const AdminCoursesPage = async () => {
  const t = await getTranslations("admin.courses_page");
  const user = await currentUser();

  if (!user) {
    return redirect("/auth");
  }

  if (user.role !== UserRole.ADMIN) {
    return redirect("/dashboard");
  }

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

  return (
    <div className="p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{t("title")}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("col_title")}</TableHead>
                <TableHead>{t("col_instructor")}</TableHead>
                <TableHead>{t("col_published")}</TableHead>
                <TableHead>{t("col_actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {courses.map((course) => (
                <TableRow key={course.id}>
                  <TableCell>{course.title}</TableCell>
                  <TableCell>
                    {course.user?.name || course.user?.email || "-"}
                  </TableCell>
                  <TableCell>{course.isPublished ? t("yes") : t("no")}</TableCell>
                  <TableCell>
                    <AdminCourseActions
                      courseId={course.id}
                      isPublished={course.isPublished}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminCoursesPage;
