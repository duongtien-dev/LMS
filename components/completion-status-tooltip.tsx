"use client";

import { ReactNode } from "react";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export interface CompletionField {
  label: string;
  completed: boolean;
}

interface CompletionStatusTooltipProps {
  fields: CompletionField[];
  title?: string;
  allCompletedText?: string;
  children: ReactNode;
}

export const CompletionStatusTooltip = ({
  fields,
  title = "Required fields",
  allCompletedText = "All required fields are completed",
  children,
}: CompletionStatusTooltipProps) => {
  const isAllCompleted = fields.every((field) => field.completed);

  return (
    <TooltipProvider delayDuration={150}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            className="inline-flex cursor-help items-center gap-x-1.5 rounded-md text-left transition hover:opacity-75 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            {children}
            <Info className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          </button>
        </TooltipTrigger>
        <TooltipContent
          side="top"
          align="start"
          className="w-64 rounded-lg border border-slate-200 bg-white p-3 text-slate-900 shadow-lg"
        >
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            {title}
          </p>
          <ul className="space-y-1.5">
            {fields.map((field) => (
              <li
                key={field.label}
                className="flex items-start gap-x-2 text-xs"
              >
                {field.completed ? (
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                ) : (
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500" />
                )}
                <span
                  className={cn(
                    field.completed
                      ? "text-slate-500"
                      : "font-medium text-slate-900"
                  )}
                >
                  {field.label}
                </span>
              </li>
            ))}
          </ul>
          {isAllCompleted && (
            <p className="mt-2 border-t border-slate-100 pt-2 text-xs font-medium text-emerald-600">
              {allCompletedText}
            </p>
          )}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
