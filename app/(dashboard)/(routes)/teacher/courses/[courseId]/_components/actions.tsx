"use client";

import axios from "axios";
import { Trash } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { ConfirmModal } from "@/components/modals/confirm-modal";
import { useConfettiStore } from "@/hooks/use-confetti-store";
import { InfoTooltip } from "@/components/ui/info-tooltip";

interface ActionsProps {
  disabled: boolean;
  courseId: string;
  isPublished: boolean;
  reviewStatus?: string | null; // "draft" | "pending" | "approved" | "rejected"
};

export const Actions = ({
  disabled,
  courseId,
  isPublished,
  reviewStatus
}: ActionsProps) => {
  const t = useTranslations("teacher.course_setup");
  const router = useRouter();
  const confetti = useConfettiStore();
  const [isLoading, setIsLoading] = useState(false);

  const isPendingReview = !isPublished && reviewStatus === "pending";
  const isRejected = !isPublished && reviewStatus === "rejected";
  const isApproved = reviewStatus === "approved";

  const onClick = async () => {
    try {
      setIsLoading(true);

      if (isPublished) {
        // Teacher hides their own course (can re-publish freely once approved)
        await axios.patch(`/api/courses/${courseId}/unpublish`);
        toast.success(t("course_unpublished"));
      } else if (isPendingReview) {
        // Withdraw review request → back to draft
        await axios.patch(`/api/courses/${courseId}/unpublish`);
        toast.success(t("review_withdrawn"));
      } else {
        // Submit for admin review (or publish directly if already approved)
        const response = await axios.patch(`/api/courses/${courseId}/publish`);
        if (response.data?.submittedForReview) {
          toast.success(t("review_submitted"));
        } else {
          toast.success(t("course_published"));
          confetti.onOpen();
        }
      }

      router.refresh();
    } catch {
      toast.error(t("something_went_wrong"));
    } finally {
      setIsLoading(false);
    }
  }
  
  const onDelete = async () => {
    try {
      setIsLoading(true);

      await axios.delete(`/api/courses/${courseId}`);

      toast.success(t("course_deleted"));
      router.refresh();
      router.push(`/teacher/courses`);
      router.refresh();
    } catch {
      toast.error(t("something_went_wrong"));
    } finally {
      setIsLoading(false);
    }
  }

  const buttonLabel = isPublished
    ? t("actions_unpublish")
    : isPendingReview
      ? t("actions_withdraw_review")
      : isRejected
        ? t("actions_resubmit_review")
        : isApproved
          ? t("actions_publish")
          : t("actions_submit_review");

  return (
    <div className="flex items-center gap-x-2">
      <Button
        onClick={onClick}
        disabled={disabled || isLoading}
        variant="outline"
        size="sm"
      >
        {buttonLabel}
      </Button>
      <InfoTooltip content="First-time publish submits your course for admin review. Once approved, you can publish or unpublish freely." />
      <ConfirmModal onConfirm={onDelete}>
        <Button size="sm" disabled={isLoading}>
          <Trash className="h-4 w-4" />
        </Button>
      </ConfirmModal>
    </div>
  )
}