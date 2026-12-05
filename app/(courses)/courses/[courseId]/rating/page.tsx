"use client";

import { useTranslations } from "next-intl";
import { StudentCourseNavbar } from "@/components/courses/student-course-navbar";
import { Star } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

const CourseRatingPage = ({
  params
}: {
  params: { courseId: string }
}) => {
  const t = useTranslations("course.rating");
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [review, setReview] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (rating < 1 || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await axios.post(`/api/courses/${params.courseId}/ratings`, {
        rating,
        review: review.trim() || undefined,
      });
      toast.success("Thank you for your review!");
      router.refresh();
    } catch (error: any) {
      toast.error(error?.response?.data || "Failed to submit rating");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <StudentCourseNavbar courseId={params.courseId} />
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold">{t("rate_this_course")}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {t("share_experience")}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t("your_rating")}</CardTitle>
            <CardDescription>
              {t("help_others")}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Star Rating */}
            <div className="flex flex-col items-center gap-4 py-6">
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoveredRating(star)}
                    onMouseLeave={() => setHoveredRating(0)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`h-10 w-10 ${
                        star <= (hoveredRating || rating)
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-slate-300 dark:text-slate-700'
                      }`}
                    />
                  </button>
                ))}
              </div>
              {rating > 0 && (
                <p className="text-sm font-medium">
                  {rating === 1 && t("poor")}
                  {rating === 2 && t("fair")}
                  {rating === 3 && t("good")}
                  {rating === 4 && t("very_good")}
                  {rating === 5 && t("excellent")}
                </p>
              )}
            </div>

            {/* Review Text */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                {t("write_review")}
              </label>
              <Textarea
                placeholder={t("review_placeholder")}
                value={review}
                onChange={(e) => setReview(e.target.value)}
                rows={6}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground">
                {t("review_hint")}
              </p>
            </div>

            {/* Submit Button */}
            <Button
              onClick={handleSubmit}
              disabled={rating === 0}
              className="w-full"
              size="lg"
            >
              {t("submit_rating")}
            </Button>
          </CardContent>
        </Card>

        {/* Existing Reviews Section (Placeholder) */}
        <Card>
          <CardHeader>
            <CardTitle>{t("course_reviews")}</CardTitle>
            <CardDescription>
              {t("see_others")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground text-center py-8">
              {t("no_reviews")}
            </p>
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default CourseRatingPage;
