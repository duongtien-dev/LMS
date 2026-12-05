"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import { formatPrice } from "@/lib/format";
import { InfoTooltip } from "@/components/ui/info-tooltip";
import { Wallet } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface PayoutItem {
  id: string;
  amount: number;
  status: string;
  bankInfo?: { bankName?: string; accountNumber?: string; accountHolder?: string } | null;
  note?: string | null;
  adminNote?: string | null;
  createdAt: string;
  processedAt?: string | null;
  teacher?: { id: string; name: string | null; email: string | null } | null;
}

const STATUS_TABS = ["all", "pending", "approved", "paid", "rejected"] as const;
type StatusTab = (typeof STATUS_TABS)[number];

const statusVariant = (status: string) => {
  switch (status) {
    case "paid":
    case "approved":
      return "secondary" as const;
    case "rejected":
      return "destructive" as const;
    default:
      return "outline" as const;
  }
};

export default function AdminPayoutsPage() {
  const t = useTranslations("admin.payouts_page");
  const [payouts, setPayouts] = useState<PayoutItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<StatusTab>("pending");
  const [rejectTarget, setRejectTarget] = useState<PayoutItem | null>(null);
  const [adminNote, setAdminNote] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await axios.get("/api/admin/payouts");
      setPayouts(response.data.payouts || []);
    } catch (error) {
      console.error("Failed to fetch payouts:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const process = async (
    payoutId: string,
    action: "approve" | "reject" | "paid",
    note?: string,
  ) => {
    try {
      setIsProcessing(true);
      await axios.patch(`/api/admin/payouts/${payoutId}`, {
        action,
        adminNote: note,
      });
      toast.success(
        action === "approve"
          ? t("approve_toast")
          : action === "paid"
            ? t("paid_toast")
            : t("reject_toast"),
      );
      setRejectTarget(null);
      setAdminNote("");
      await fetchData();
    } catch (error) {
      console.error(error);
      toast.error(t("process_failed"));
    } finally {
      setIsProcessing(false);
    }
  };

  const statusLabel = (status: string) => {
    switch (status) {
      case "paid":
        return t("status_paid");
      case "approved":
        return t("status_approved");
      case "rejected":
        return t("status_rejected");
      default:
        return t("status_pending");
    }
  };

  const filtered =
    activeTab === "all" ? payouts : payouts.filter((p) => p.status === activeTab);

  return (
    <div className="p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5" />
            {t("title")}
          </CardTitle>
          <CardDescription>{t("desc")}</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Status filter tabs */}
          <div className="flex flex-wrap gap-2 mb-4">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded-md text-sm border transition-colors ${
                  activeTab === tab
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background hover:bg-muted"
                }`}
              >
                {tab === "all" && t("filter_all")}
                {tab === "pending" && t("filter_pending")}
                {tab === "approved" && t("filter_approved")}
                {tab === "paid" && t("filter_paid")}
                {tab === "rejected" && t("filter_rejected")}
              </button>
            ))}
          </div>
          {isLoading ? (
            <p className="text-sm text-muted-foreground">...</p>
          ) : filtered.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("no_payouts")}</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("col_teacher")}</TableHead>
                  <TableHead>{t("col_amount")}</TableHead>
                  <TableHead>{t("col_bank")}</TableHead>
                  <TableHead>{t("col_status")}</TableHead>
                  <TableHead>{t("col_requested_at")}</TableHead>
                  <TableHead>
                    <div className="flex items-center gap-1.5">
                      <span>{t("col_actions")}</span>
                      <InfoTooltip content="Approve confirms and reserves the payout request. Mark Paid records that the bank transfer is complete." />
                    </div>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((payout) => (
                  <TableRow key={payout.id}>
                    <TableCell>
                      <div className="font-medium">
                        {payout.teacher?.name || payout.teacher?.email || "-"}
                      </div>
                      {payout.note && (
                        <div className="text-xs text-muted-foreground truncate max-w-[180px]">
                          {t("col_note")}: {payout.note}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>{formatPrice(payout.amount)}</TableCell>
                    <TableCell className="text-xs">
                      {payout.bankInfo
                        ? `${payout.bankInfo.bankName || "-"} · ${payout.bankInfo.accountNumber || "-"}`
                        : "-"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusVariant(payout.status)}>
                        {statusLabel(payout.status)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(payout.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <PayoutActions
                        payout={payout}
                        t={t}
                        isProcessing={isProcessing}
                        onApprove={() => process(payout.id, "approve")}
                        onPaid={() => process(payout.id, "paid")}
                        onReject={() => {
                          setRejectTarget(payout);
                          setAdminNote("");
                        }}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
      {/* Reject dialog */}
      <Dialog open={!!rejectTarget} onOpenChange={(open) => !open && setRejectTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("reject_dialog_title")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <p className="text-sm text-muted-foreground">{t("reject_dialog_desc")}</p>
            <Textarea
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              placeholder={t("note_placeholder")}
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectTarget(null)} disabled={isProcessing}>
              {t("cancel")}
            </Button>
            <Button
              onClick={() => rejectTarget && process(rejectTarget.id, "reject", adminNote)}
              disabled={isProcessing}
            >
              {t("confirm_reject")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Inline action buttons per payout status
function PayoutActions({
  payout,
  t,
  isProcessing,
  onApprove,
  onPaid,
  onReject,
}: {
  payout: PayoutItem;
  t: (key: string) => string;
  isProcessing: boolean;
  onApprove: () => void;
  onPaid: () => void;
  onReject: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1">
      {payout.status === "pending" && (
        <>
          <Button size="sm" onClick={onApprove} disabled={isProcessing}>
            {t("approve")}
          </Button>
          <Button size="sm" variant="outline" onClick={onReject} disabled={isProcessing}>
            {t("reject")}
          </Button>
        </>
      )}
      {payout.status === "approved" && (
        <>
          <Button size="sm" onClick={onPaid} disabled={isProcessing}>
            {t("mark_paid")}
          </Button>
          <Button size="sm" variant="outline" onClick={onReject} disabled={isProcessing}>
            {t("reject")}
          </Button>
        </>
      )}
      {(payout.status === "paid" || payout.status === "rejected") && (
        <span className="text-xs text-muted-foreground">
          {payout.processedAt ? new Date(payout.processedAt).toLocaleDateString() : "-"}
        </span>
      )}
    </div>
  );
}