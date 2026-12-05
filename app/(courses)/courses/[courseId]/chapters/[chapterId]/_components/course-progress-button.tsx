"use client";

import axios from "axios";
import { CheckCircle, XCircle, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { useConfettiStore } from "@/hooks/use-confetti-store";
import { useCompletionCriteria } from "@/components/learning/completion-criteria-context";
import { InfoTooltip } from "@/components/ui/info-tooltip";

interface CourseProgressButtonProps {
  chapterId: string;
  courseId: string;
  isCompleted?: boolean;
  nextChapterId?: string;
}

export const CourseProgressButton = ({
  chapterId,
  courseId,
  isCompleted,
  nextChapterId,
}: CourseProgressButtonProps) => {
  const t = useTranslations("course.chapter");
  const router = useRouter();
  const confetti = useConfettiStore();
  const [isLoading, setIsLoading] = useState(false);
  const { state } = useCompletionCriteria();

  const onClick = async () => {
    try {
      setIsLoading(true);

      await axios.put(
        `/api/courses/${courseId}/chapters/${chapterId}/progress`,
        {
          isCompleted: !isCompleted,
        }
      );

      if (!isCompleted && !nextChapterId) {
        confetti.onOpen();
      }

      if (!isCompleted && nextChapterId) {
        router.push(`/courses/${courseId}/chapters/${nextChapterId}`);
      }

      toast.success(t("progress_updated"));
      router.refresh();
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        const data = error.response?.data;
        const message =
          typeof data === "string"
            ? data
            : data?.message || "Something went wrong";
        toast.error(message);
      } else {
        toast.error(t("something_went_wrong"));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const Icon = isCompleted ? XCircle : CheckCircle;

  // When marking as complete, check if eligible
  // When unmarking (isCompleted is true), always allow
  const isDisabled = isLoading || (!isCompleted && !state.isEligibleToComplete);

  return (
    <div className="space-y-2">
      <Button
        onClick={onClick}
        disabled={isDisabled}
        type="button"
        variant={isCompleted ? "outline" : "default"}
        className="w-full md:w-auto"
      >
        {isCompleted ? t("not_completed") : t("mark_as_complete")}
        <Icon className="h-4 w-4 ml-2" />
      </Button>

      {/* Show hint when button is disabled due to incomplete criteria */}
      {!isCompleted && !state.isEligibleToComplete && (
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <Lock className="h-3 w-3 shrink-0" />
          <span>{t("complete_requirements_hint")}</span>
          <InfoTooltip content="Watch the chapter video (at least 30s for embedded videos), attempt all chapter quizzes, and submit any verified assignments to unlock completion." />
        </p>
      )}
    </div>
  );
};
