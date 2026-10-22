"use client";

import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

import { useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "next/navigation";

interface AdminCourseActionsProps {
  courseId: string;
  isPublished: boolean;
  reviewStatus?: string | null; // "draft" | "pending" | "approved" | "rejected"
}

export const AdminCourseActions = ({
  courseId,
  isPublished,
  reviewStatus,
}: AdminCourseActionsProps) => {
  const t = useTranslations("admin.course_actions");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<"hide" | "reject">("hide");
  const [comment, setComment] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleHide = async () => {
    try {
      setIsLoading(true);
      await axios.patch(`/api/admin/courses/${courseId}/unpublish`, {
        comment,
      });
      toast.success(t("unpublished_toast"));
      setOpen(false);
      setComment("");
      router.refresh();
    } catch (error) {
      console.error(error);
      toast.error(t("update_failed"));
    } finally {
      setIsLoading(false);
    }
  };

  const handleReview = async (action: "approve" | "reject") => {
    if (action === "reject" && !open) {
      // Open dialog to collect rejection reason first
      setDialogMode("reject");
      setOpen(true);
      return;
    }

    try {
      setIsLoading(true);
      await axios.patch(`/api/admin/courses/${courseId}/review`, {
        action,
        comment: action === "reject" ? comment : undefined,
      });
      toast.success(action === "approve" ? t("approved_toast") : t("rejected_toast"));
      setOpen(false);
      setComment("");
      router.refresh();
    } catch (error) {
      console.error(error);
      toast.error(t("update_failed"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {reviewStatus === "pending" && (
        <>
          <Button
            size="sm"
            onClick={() => handleReview("approve")}
            disabled={isLoading}
          >
            {t("approve")}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleReview("reject")}
            disabled={isLoading}
          >
            {t("reject")}
          </Button>
        </>
      )}

      {reviewStatus === "rejected" && (
        <Badge variant="destructive" className="text-xs">
          {t("status_rejected")}
        </Badge>
      )}

      {isPublished && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setDialogMode("hide");
            setOpen(true);
          }}
          disabled={isLoading}
        >
          {t("hide_comment")}
        </Button>
      )}

      {!isPublished && reviewStatus !== "pending" && reviewStatus !== "rejected" && (
        <span className="text-xs text-muted-foreground">{t("already_unpublished")}</span>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {dialogMode === "reject" ? t("reject_dialog_title") : t("dialog_title")}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <p className="text-sm text-muted-foreground">
              {dialogMode === "reject" ? t("reject_dialog_desc") : t("dialog_desc")}
            </p>
            <Textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={t("comment_placeholder")}
              rows={4}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setOpen(false)}
              disabled={isLoading}
            >{t("cancel")}</Button>
            <Button
              size="sm"
              onClick={() => (dialogMode === "reject" ? handleReview("reject") : handleHide())}
              disabled={isLoading}
            >
              {dialogMode === "reject" ? t("confirm_reject") : t("confirm_hide")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
