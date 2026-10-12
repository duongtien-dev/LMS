"use client";

import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

import { useTranslations } from "next-intl";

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
}

export const AdminCourseActions = ({
  courseId,
  isPublished,
}: AdminCourseActionsProps) => {
  const t = useTranslations("admin.course_actions");
  const router = useRouter();
  const [open, setOpen] = useState(false);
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

  if (!isPublished) {
    return (
      <span className="text-xs text-muted-foreground">{t("already_unpublished")}</span>
    );
  }

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        disabled={isLoading}
      >
        {t("hide_comment")}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("dialog_title")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <p className="text-sm text-muted-foreground">
              {t("dialog_desc")}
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
            <Button size="sm" onClick={handleHide} disabled={isLoading}>{t("confirm_hide")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
