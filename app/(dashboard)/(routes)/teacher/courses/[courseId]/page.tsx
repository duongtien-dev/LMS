import { IconBadge } from "@/components/icon-badge";
import { db } from "@/lib/db";
import {
  CircleDollarSign,
  LayoutDashboard,
  ListChecks,
  File,
  Video,
  GraduationCap,
  Award,
  Pencil,
} from "lucide-react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";

import { TitleForm } from "./_components/title-form";
import { ImageForm } from "./_components/image-form";
import { AttachmentForm } from "./_components/attachment-form";
import { currentUser } from "@/lib/auth";
import { DescriptionForm } from "./_components/description-form";
import { Banner } from "@/components/banner";
import { CompletionStatusTooltip } from "@/components/completion-status-tooltip";
import { CategoryForm } from "./_components/category-form";
import { ChaptersForm } from "./_components/chapters-form";
import { Actions } from "./_components/actions";
import { AiCourseContentGenerator } from "@/components/ai/ai-course-content-generator";
import { LiveSessionForm } from "./_components/live-session-form";
import { PriceForm } from "./_components/price-form";
import { LearningOutcomesForm } from "./_components/learning-outcomes-form";
import { TagsForm } from "./_components/tags-form";
import { PrerequisitesForm } from "./_components/prerequisites-form";
import { HighlightsForm } from "./_components/highlights-form";
import { ProjectsForm } from "./_components/projects-form";
import { AudienceForm } from "./_components/audience-form";
import { FAQForm } from "./_components/faq-form";
import { PromoVideoForm } from "./_components/promo-video-form";
import { TestimonialsManagement } from "./_components/testimonials-management";
import { CourseNavbar } from "@/components/courses/course-navbar";
import { CertificateManager } from "./_components/certificate-manager";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CertificateTemplateForm } from "./certificates/_components/certificate-template-form";
import { CertificateRequirements } from "./certificates/_components/certificate-requirements";
import { IssuedCertificatesList } from "./certificates/_components/issued-certificates-list";

const CourseIdPage = async ({ params }: { params: { courseId: string } }) => {
  const user = await currentUser();
  let userId = user?.id ?? "";

  if (!userId) {
    return redirect("/");
  }

  // Optimized query with only necessary fields
  const course = await db.course.findUnique({
    where: {
      id: params.courseId,
      userId,
    },
    select: {
      id: true,
      userId: true,
      title: true,
      description: true,
      imageUrl: true,
      price: true,
      isFree: true,
      isPublished: true,
      adminComment: true,
      reviewStatus: true,
      reviewComment: true,
      reviewedBy: true,
      reviewedAt: true,
      categoryId: true,
      learningOutcomes: true,
      tags: true,
      prerequisites: true,
      courseObjectives: true,
      highlights: true,
      projectsIncluded: true,
      whoIsThisFor: true,
      faqs: true,
      promoVideoUrl: true,
      promoVideoType: true,
      finalExamQuestions: true,
      finalExamEnabled: true,
      createdAt: true,
      updatedAt: true,
      chapters: {
        select: {
          id: true,
          title: true,
          description: true,
          videoUrl: true,
          position: true,
          isPublished: true,
          isFree: true,
          isPreview: true,
          courseId: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: {
          position: "asc",
        },
      },
      attachments: {
        select: {
          id: true,
          name: true,
          url: true,
          type: true,
          fileType: true,
          courseId: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      },
      certificateTemplate: true,
    },
  });

  const categories = await db.category.findMany({
    orderBy: {
      name: "asc",
    },
  });

  // Fetch testimonials
  const testimonials = await db.testimonial.findMany({
    where: {
      courseId: params.courseId,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  // Check for active live session
  const activeLiveSession = await db.liveSession.findFirst({
    where: {
      courseId: params.courseId,
      isLive: true,
    },
  });

  // Counts for requirements tabs
  const totalQuizzes = await db.quiz.count({
    where: {
      chapter: {
        courseId: params.courseId,
        isPublished: true,
      },
      isPublished: true,
    },
  });

  const totalAssignments = await db.assignment.count({
    where: {
      courseId: params.courseId,
      isPublished: true,
    },
  });

  // Recent issued certificates (for issued tab)
  const courseCertificates = await db.certificate.findMany({
    where: {
      courseId: params.courseId,
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 10,
  });

  if (!course) {
    return redirect("/");
  }

  const t = await getTranslations("teacher.course_setup");

  const completionFields = [
    { label: t("completion_title"), completed: Boolean(course.title) },
    {
      label: t("completion_description"),
      completed: Boolean(course.description),
    },
    { label: t("completion_image"), completed: Boolean(course.imageUrl) },
    { label: t("completion_category"), completed: Boolean(course.categoryId) },
    {
      label: t("completion_price"),
      completed: Boolean(course.isFree || course.price),
    },
    {
      label: t("completion_published_chapter"),
      completed: course.chapters.some((chapter) => chapter.isPublished),
    },
  ];

  const totalFields = completionFields.length;
  const completedFields = completionFields.filter(
    (field) => field.completed
  ).length;

  const completionText = `(${completedFields}/${totalFields})`;

  const isComplete = completionFields.every((field) => field.completed);

  return (
    <>
      {!course.isPublished && course.reviewStatus === "pending" && (
        <Banner
          variant="warning"
          label={t("pending_review_banner")}
        />
      )}
      {!course.isPublished && course.reviewStatus === "rejected" && (
        <Banner
          variant="destructive"
          label={
            course.reviewComment
              ? t("rejected_banner", { comment: course.reviewComment })
              : t("rejected_banner_no_comment")
          }
        />
      )}
      {!course.isPublished && course.reviewStatus !== "pending" && course.reviewStatus !== "rejected" && (
        <Banner
          label={
            course.adminComment
              ? t("unpublished_by_admin", { comment: course.adminComment })
              : t("unpublished_banner")
          }
        />
      )}
      <CourseNavbar courseId={params.courseId} />
      <div className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-y-2">
            <h1 className="text-2xl font-medium">{t("title")}</h1>
            <CompletionStatusTooltip
              fields={completionFields}
              title={t("completion_tooltip_title")}
              allCompletedText={t("completion_all_completed")}
            >
              <span className="text-sm text-slate-700">
                {t("complete_fields", { completionText })}
              </span>
            </CompletionStatusTooltip>
          </div>
          <div className="flex items-center gap-x-2">
            <AiCourseContentGenerator
              courseId={course.id}
              courseTitle={course.title}
            />
            <Actions
              disabled={!isComplete}
              courseId={params.courseId}
              isPublished={course.isPublished}
              reviewStatus={course.reviewStatus}
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-16">
          <div>
            <div className="flex items-center gap-x-2">
              <IconBadge icon={LayoutDashboard} />
              <h2 className="text-xl">{t("customize_title")}</h2>
            </div>
            <TitleForm initialData={course} courseId={course.id} />
            <DescriptionForm initialData={course} courseId={course.id} />
            <ImageForm initialData={course} courseId={course.id} />
            <CategoryForm
              initialData={course}
              courseId={course.id}
              options={categories.map((category) => ({
                label: category.name,
                value: category.id,
              }))}
            />
            <PriceForm initialData={course} courseId={course.id} />
            <LearningOutcomesForm initialData={course} courseId={course.id} />
            <TagsForm initialData={course} courseId={course.id} />
            <PrerequisitesForm initialData={course} courseId={course.id} />
            <HighlightsForm initialData={course} courseId={course.id} />
            <ProjectsForm initialData={course} courseId={course.id} />
            <AudienceForm initialData={course} courseId={course.id} />
            <FAQForm initialData={course} courseId={course.id} />
            <PromoVideoForm initialData={course} courseId={course.id} />
            <TestimonialsManagement
              courseId={course.id}
              testimonials={testimonials}
            />
          </div>
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-x-2">
                <IconBadge icon={ListChecks} />
                <h2 className="text-xl">{t("chapters_title")}</h2>
              </div>
              <ChaptersForm initialData={course} courseId={course.id} />
            </div>
            <div>
              <div className="flex items-center gap-x-2">
                <IconBadge icon={File} />
                <h2 className="text-xl">{t("resources_title")}</h2>
              </div>
              <AttachmentForm initialData={course} courseId={course.id} />
            </div>
            <div>
              <div className="flex items-center gap-x-2">
                <IconBadge icon={GraduationCap} />
                <h2 className="text-xl">{t("final_exam_title")}</h2>
              </div>
              <div className="mt-2">
                <div className="border bg-slate-100 rounded-md p-4">
                  <div className="font-medium flex items-center justify-between">
                    {t("manage_final_exams")}
                    <Link href={`/teacher/courses/${course.id}/final-exams`}>
                      <Button variant="ghost">
                        <Pencil className="h-4 w-4 mr-2" />
                        {t("manage_exams_btn")}
                      </Button>
                    </Link>
                  </div>
                  <p className="text-sm mt-2">
                    {t("final_exam_desc")}
                  </p>
                </div>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-x-2">
                <IconBadge icon={Award} />
                <h2 className="text-xl">{t("certificate_template_title")}</h2>
              </div>
              <div className="mt-2">
                <CertificateManager
                  courseId={course.id}
                  certificateTemplate={course.certificateTemplate}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CourseIdPage;

