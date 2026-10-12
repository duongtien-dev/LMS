"use client";

import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";

interface CourseEnrollButtonProps {
  courseId: string;
}

export const CourseEnrollButton = ({
  courseId,
}: CourseEnrollButtonProps) => {
  const t = useTranslations("course.video_player");
  const [isLoading, setIsLoading] = useState(false);

  const onClick = async () => {
    try {
      setIsLoading(true);

      const response = await axios.post(`/api/courses/${courseId}/enroll`);

      if (response.status === 200) {
        toast.success(t("enroll_success"));
        window.location.reload();
      } else {
        toast.error(t("something_went_wrong"));
      }
    } catch (error) {
      toast.error(t("something_went_wrong"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      onClick={onClick}
      disabled={isLoading}
      size="sm"
      className="w-full md:w-auto"
    >
      {t("enroll_button")}
    </Button>
  );
};
