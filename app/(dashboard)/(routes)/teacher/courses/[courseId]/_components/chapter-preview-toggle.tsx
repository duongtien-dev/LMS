"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import toast from "react-hot-toast";
import axios from "axios";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ChapterPreviewToggleProps {
  courseId: string;
  chapterId: string;
  isPreview: boolean;
}

export const ChapterPreviewToggle = ({
  courseId,
  chapterId,
  isPreview,
}: ChapterPreviewToggleProps) => {
  const t = useTranslations("teacher.course_forms");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const onClick = async () => {
    try {
      setIsLoading(true);
      
      await axios.patch(`/api/courses/${courseId}/chapters/${chapterId}`, {
        isPreview: !isPreview,
      });

      toast.success(
        !isPreview 
          ? t("preview_enabled_toast") 
          : t("preview_disabled_toast")
      );
      
      router.refresh();
    } catch (error) {
      toast.error(t("something_went_wrong"));
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      onClick={onClick}
      disabled={isLoading}
      variant={isPreview ? "default" : "outline"}
      size="sm"
      className="w-full"
    >
      {isPreview ? (
        <>
          <Eye className="h-4 w-4 mr-2" />
          {t("preview_enabled")}
        </>
      ) : (
        <>
          <EyeOff className="h-4 w-4 mr-2" />
          {t("preview_enable")}
        </>
      )}
    </Button>
  );
};
