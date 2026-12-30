"use client";

import { Label } from "@/components/ui/label";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cowHead } from "@lucide/lab";
import { Check, Clock, Icon, Info, X } from "lucide-react";

export const CowHeadIcon = ({ className }: { className?: string }) => (
  <Icon iconNode={cowHead} className={className} />
);

export function renderTransferStatus(status: string) {
  const norm = (status || "").toUpperCase();
  if (norm === "APPROVED" || norm === "COMPLETED") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
        <Check className="size-3 text-emerald-600" />
        <span>Approved</span>
      </span>
    );
  }
  if (norm.includes("PENDING") || norm === "SUBMITTED" || norm === "FOR_REVIEW") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
        <Clock className="size-3 text-amber-600" />
        <span>Pending MAO Review</span>
      </span>
    );
  }
  if (norm.includes("REJECT") || norm.includes("RETURN")) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700">
        <X className="size-3 text-rose-600" />
        <span>Returned / Rejected</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
      <span>{status.replaceAll("_", " ")}</span>
    </span>
  );
}

export function TransferFieldLabel({
  htmlFor,
  label,
  help,
}: {
  htmlFor: string;
  label: string;
  help: string;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <Label htmlFor={htmlFor} className="text-xs font-semibold text-slate-700">
        {label}
      </Label>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            aria-label={`Help: ${label.replace(/\s*\(optional\)$/i, "")}`}
            className="inline-flex size-4 shrink-0 items-center justify-center rounded-full text-slate-400 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <Info className="size-3.5" />
          </button>
        </TooltipTrigger>
        <TooltipContent side="top" align="start" className="max-w-xs leading-relaxed">
          {help}
        </TooltipContent>
      </Tooltip>
    </div>
  );
}
