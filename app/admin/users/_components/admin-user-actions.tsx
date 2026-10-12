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
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface AdminUserActionsProps {
  userId: string;
  userName: string;
}

export const AdminUserActions = ({
  userId,
  userName,
}: AdminUserActionsProps) => {
  const t = useTranslations("admin.user_actions");
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);

  const onSend = async () => {
    try {
      setLoading(true);
      await axios.post("/api/admin/messages", {
        recipientIds: [userId],
        title,
        body,
      });
      toast.success(t("sent"));
      setOpen(false);
      setTitle("");
      setBody("");
    } catch (error) {
      console.error(error);
      toast.error(t("send_failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          Message
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("dialog_title", { name: userName })}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="title">{t("label_title")}</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t("title_placeholder")}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="body">{t("message_btn")}</Label>
            <Textarea
              id="body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={t("body_placeholder")}
              rows={5}
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            onClick={onSend}
            disabled={loading || !title.trim() || !body.trim()}
          >
            {loading ? t("sending") : t("send")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
