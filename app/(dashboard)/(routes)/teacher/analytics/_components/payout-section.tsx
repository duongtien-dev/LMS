"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import { Wallet, RefreshCw } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { InfoTooltip } from "@/components/ui/info-tooltip";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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

interface Payout {
  id: string;
  amount: number;
  status: string;
  bankInfo?: { bankName?: string; accountNumber?: string; accountHolder?: string } | null;
  note?: string | null;
  adminNote?: string | null;
  createdAt: string;
  processedAt?: string | null;
}

interface PayoutData {
  totalEarned: number;
  totalPaidOut: number;
  totalPending: number;
  availableBalance: number;
  payouts: Payout[];
}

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

export const PayoutSection = () => {
  const t = useTranslations("teacher.analytics_earnings");
  const [data, setData] = useState<PayoutData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [amount, setAmount] = useState("");
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountHolder, setAccountHolder] = useState("");
  const [note, setNote] = useState("");

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await axios.get("/api/teacher/payouts");
      setData(response.data);
    } catch (error) {
      console.error("Failed to fetch payout data:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const submitPayout = async () => {
    const payoutAmount = Number(amount);
    if (!payoutAmount || payoutAmount <= 0) {
      toast.error(t("payout_amount_invalid"));
      return;
    }

    try {
      setIsSubmitting(true);
      await axios.post("/api/teacher/payouts", {
        amount: payoutAmount,
        bankInfo: { bankName, accountNumber, accountHolder },
        note,
      });
      toast.success(t("payout_requested"));
      setOpen(false);
      setAmount("");
      setNote("");
      await fetchData();
    } catch (error: any) {
      const msg =
        error?.response?.status === 400
          ? t("payout_amount_invalid")
          : t("payout_request_failed");
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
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

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wallet className="h-5 w-5" />
          {t("available_balance")}
        </CardTitle>
        <CardDescription>{t("revenue_share_note")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Balance summary */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-lg border p-4">
            <p className="text-sm text-muted-foreground flex items-center gap-1.5">
              <span>{t("available_balance")}</span>
              <InfoTooltip content="Available Balance = Total Earned - Paid Out - Pending Payout Requests." />
            </p>
            <p className="text-2xl font-bold text-green-600">
              {formatPrice(data?.availableBalance || 0)}
            </p>
          </div>
          <div className="rounded-lg border p-4">
            <p className="text-sm text-muted-foreground flex items-center gap-1.5">
              <span>{t("total_earned")}</span>
              <InfoTooltip content="Net teacher earnings after platform revenue-share deduction." />
            </p>
            <p className="text-2xl font-bold">
              {formatPrice(data?.totalEarned || 0)}
            </p>
          </div>
          <div className="rounded-lg border p-4">
            <p className="text-sm text-muted-foreground">{t("total_paid_out")}</p>
            <p className="text-2xl font-bold">
              {formatPrice(data?.totalPaidOut || 0)}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Button
            onClick={() => setOpen(true)}
            disabled={isLoading || !data?.availableBalance || data.availableBalance <= 0}
          >
            {t("request_payout")}
          </Button>
          <Button variant="outline" size="sm" onClick={fetchData} disabled={isLoading}>
            <RefreshCw className="h-4 w-4 mr-1" />
            {t("refresh")}
          </Button>
          {!isLoading && !data?.availableBalance && (
            <span className="text-sm text-muted-foreground">{t("no_balance")}</span>
          )}
        </div>
        {/* Payout history */}
        <div>
          <h3 className="text-sm font-medium mb-3">{t("payout_history")}</h3>
          {isLoading ? (
            <p className="text-sm text-muted-foreground">{t("loading")}</p>
          ) : !data?.payouts?.length ? (
            <p className="text-sm text-muted-foreground">{t("no_payouts")}</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("col_amount")}</TableHead>
                  <TableHead>{t("col_status")}</TableHead>
                  <TableHead>{t("col_requested_at")}</TableHead>
                  <TableHead>{t("col_processed_at")}</TableHead>
                  <TableHead>{t("col_note")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.payouts.map((payout) => (
                  <TableRow key={payout.id}>
                    <TableCell>${payout.amount.toFixed(2)}</TableCell>
                    <TableCell>
                      <Badge variant={statusVariant(payout.status)}>
                        {statusLabel(payout.status)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(payout.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      {payout.processedAt
                        ? new Date(payout.processedAt).toLocaleDateString()
                        : "-"}
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate">
                      {payout.adminNote || payout.note || "-"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
        {/* Payout request dialog */}
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t("payout_dialog_title")}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <p className="text-sm text-muted-foreground">{t("payout_dialog_desc")}</p>
              <div className="space-y-2">
                <Label htmlFor="payout-amount">{t("payout_amount")}</Label>
                <Input
                  id="payout-amount"
                  type="number"
                  min="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder={data?.availableBalance?.toFixed(2) || "0.00"}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="bank-name">{t("bank_name")}</Label>
                  <Input id="bank-name" value={bankName} onChange={(e) => setBankName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="account-number">{t("account_number")}</Label>
                  <Input id="account-number" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="account-holder">{t("account_holder")}</Label>
                <Input id="account-holder" value={accountHolder} onChange={(e) => setAccountHolder(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="payout-note">{t("payout_note")}</Label>
                <Textarea id="payout-note" value={note} onChange={(e) => setNote(e.target.value)} rows={2} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)} disabled={isSubmitting}>
                {t("cancel")}
              </Button>
              <Button onClick={submitPayout} disabled={isSubmitting}>
                {t("submit_payout")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
};