"use client";

import { Badge } from "@/components/ui/badge";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Info,
  MapPin,
  ShieldCheck,
  Stethoscope,
  TrendingUp,
  User,
} from "lucide-react";
import { alertMeta, formatDate, formatNumber, type SurveillanceResponse } from "../types";

export function CattleSilhouetteSvg({
  className = "w-24 h-16 text-emerald-800",
}: {
  className?: string;
}) {
  return (
    <svg viewBox="0 0 100 65" fill="currentColor" className={className} aria-hidden="true">
      <path d="M95,24 C94,21 91,19 88,18 C87,16 85,14 83,14 C82,14 81,15 80,17 C77,17 75,19 73,21 C69,22 65,23 61,23 C57,23 53,22 49,23 C44,24 39,24 34,24 C29,24 25,26 22,29 C20,31 18,34 17,37 C16,39 15,42 15,44 C14,45 13,46 12,48 C11,50 12,52 13,53 C14,54 15,53 16,51 C17,48 18,46 19,45 L21,60 L24,60 L25,48 L30,48 L31,60 L34,60 L35,46 C39,47 44,47 49,47 C54,47 59,46 63,44 L65,60 L68,60 L69,47 L74,47 L75,60 L78,60 L79,41 C83,39 87,36 90,32 C93,29 95,27 95,24 Z" />
    </svg>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function MissionControlTooltip({ active, payload, label, unit }: any) {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="rounded-xl border border-rose-300 bg-white/95 p-3 text-xs text-slate-900 shadow-xl backdrop-blur-md">
      <div className="border-b border-slate-100 pb-1.5 mb-2 flex items-center justify-between gap-3">
        <span className="font-mono text-rose-800 font-bold">{label}</span>
        {unit && (
          <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
            {unit}
          </span>
        )}
      </div>
      <div className="space-y-1.5">
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        {payload.map((item: any) => {
          if (item.value == null) return null;
          return (
            <div key={item.dataKey || item.name} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-1.5">
                <span
                  className="size-2 rounded-full"
                  style={{ backgroundColor: item.color || "#e11d48" }}
                />
                <span className="text-slate-600 font-medium">{item.name}</span>
              </div>
              <span className="font-mono font-bold text-slate-900">
                {Number(item.value).toLocaleString("en-PH", { maximumFractionDigits: 1 })}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function AlertPanel({
  title,
  subtitle,
  alert,
  period,
  variant = "rose",
  metricsSummary,
}: {
  title: string;
  subtitle?: string;
  alert: SurveillanceResponse["disease"]["alert"];
  period: { start: string; end: string };
  variant?: "rose" | "emerald";
  metricsSummary?: { current: number; previous: number; unit: string };
}) {
  const meta = alertMeta[alert.level] || alertMeta.NORMAL;
  const isElevated = alert.level === "ELEVATED";
  const isRose = variant === "rose";

  const theme = isRose
    ? isElevated
      ? {
          cardBg: "bg-gradient-to-br from-rose-50 via-white to-rose-50 border-rose-200/90",
          iconBg: "bg-rose-100 text-rose-700 border-rose-200/80",
          iconPulse: true,
          badgeBg: "bg-rose-600 text-white shadow-xs",
          badgeDot: "bg-white",
          calloutBg: "border-rose-200/90 bg-rose-50 text-rose-950",
          calloutHeader: "text-rose-950",
          calloutTag: "bg-rose-200 text-rose-800",
          tagText: "CHECK SOON",
          ruleTag: "Large weekly increase",
        }
      : {
          cardBg: "bg-gradient-to-br from-amber-50 via-white to-amber-50 border-amber-200/90",
          iconBg: "bg-amber-100 text-amber-700 border-amber-200/80",
          iconPulse: false,
          badgeBg: "bg-amber-500 text-white shadow-xs",
          badgeDot: "bg-white",
          calloutBg: "border-amber-200/90 bg-amber-50 text-amber-950",
          calloutHeader: "text-amber-950",
          calloutTag: "bg-amber-200 text-amber-800",
          tagText: "CHECK RECORDS",
          ruleTag: "More records this week",
        }
    : alert.level === "INSUFFICIENT_DATA"
      ? {
          cardBg: "bg-gradient-to-br from-emerald-50 via-white to-teal-50 border-emerald-200/80",
          iconBg: "bg-emerald-100/80 text-emerald-700 border-emerald-200/80",
          iconPulse: false,
          badgeBg: "bg-emerald-100 text-emerald-800 border border-emerald-300/80",
          badgeDot: "bg-emerald-600",
          calloutBg: "border-emerald-200/90 bg-emerald-50 text-emerald-950",
          calloutHeader: "text-emerald-950",
          calloutTag: "bg-emerald-200 text-emerald-800",
          tagText: "ROUTINE REVIEW",
          ruleTag: "No records to compare",
        }
      : {
          cardBg: "bg-gradient-to-br from-teal-50 via-white to-slate-50 border-teal-200/80",
          iconBg: "bg-teal-100 text-teal-700 border-teal-200/80",
          iconPulse: false,
          badgeBg: "bg-teal-600 text-white shadow-xs",
          badgeDot: "bg-white",
          calloutBg: "border-teal-200/90 bg-teal-50 text-teal-950",
          calloutHeader: "text-teal-950",
          calloutTag: "bg-teal-200 text-teal-800",
          tagText: "STABLE",
          ruleTag: "No increase this week",
        };

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border p-4 sm:p-4.5 shadow-2xs transition-all duration-200 ${theme.cardBg}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`relative size-10 rounded-xl border flex items-center justify-center shrink-0 shadow-2xs ${theme.iconBg}`}
          >
            {isRose ? (
              <AlertTriangle className={`size-5 ${theme.iconPulse ? "animate-pulse" : ""}`} />
            ) : alert.level === "INSUFFICIENT_DATA" ? (
              <ShieldCheck className="size-5" />
            ) : (
              <Activity className="size-5" />
            )}
            {theme.iconPulse && (
              <span className="absolute -top-1 -right-1 flex size-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                <span className="relative inline-flex rounded-full size-2.5 bg-rose-600" />
              </span>
            )}
          </div>
          <div>
            <div className="text-[10px] font-mono font-bold tracking-wider text-slate-500 uppercase">
              {subtitle || (isRose ? "Disease Reports" : "Recorded Deaths")}
            </div>
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 leading-tight mt-0.5">
              {title}
            </h3>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold tracking-tight shrink-0 ${theme.badgeBg}`}
        >
          <span
            className={`size-1.5 rounded-full ${theme.badgeDot} ${theme.iconPulse ? "animate-pulse" : ""}`}
          />
          <span>{meta.badge}</span>
        </span>
      </div>

      <div className="mt-2.5 text-xs sm:text-sm leading-relaxed text-slate-700 font-medium">
        {alert.explanation}
      </div>

      {metricsSummary && (
        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] font-mono">
          <span className="inline-flex items-center gap-1.5 bg-white border border-slate-200/90 px-2.5 py-1 rounded-lg shadow-2xs text-slate-600">
            <span className="text-slate-400">Current Week:</span>
            <strong className="text-slate-900 font-black">
              {metricsSummary.current} {metricsSummary.unit}
            </strong>
          </span>
          <span className="inline-flex items-center gap-1.5 bg-white border border-slate-200/90 px-2.5 py-1 rounded-lg shadow-2xs text-slate-600">
            <span className="text-slate-400">Prior Week:</span>
            <strong className="text-slate-900 font-black">
              {metricsSummary.previous} {metricsSummary.unit}
            </strong>
          </span>
          {metricsSummary.current > metricsSummary.previous && (
            <span className="inline-flex items-center gap-1 text-rose-700 font-bold bg-rose-50 border border-rose-200/70 px-2 py-0.5 rounded-md">
              <TrendingUp className="size-3" />
              <span>+{metricsSummary.current - metricsSummary.previous} net change</span>
            </span>
          )}
        </div>
      )}

      <div className={`mt-3 rounded-xl border p-3 sm:p-3.5 space-y-1.5 ${theme.calloutBg}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider">
            {isRose ? (
              <AlertCircle className="size-3.5 text-rose-600 shrink-0" />
            ) : (
              <CheckCircle2 className="size-3.5 text-emerald-700 shrink-0" />
            )}
            <span className={theme.calloutHeader}>Recommended Action</span>
          </div>
          <span className={`text-[9.5px] font-mono font-black px-1.5 py-0.5 rounded ${theme.calloutTag}`}>
            {theme.tagText}
          </span>
        </div>
        <p className="text-xs sm:text-[12.5px] leading-relaxed font-semibold">{meta.nextStep}</p>
      </div>

      <div className="mt-3 border-t border-slate-200/70 pt-2 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-500">
        <div className="flex items-center gap-1.5">
          <Calendar className="size-3.5 text-slate-400 shrink-0" />
          <span>
            {formatDate(period.start)} – {formatDate(period.end)}
          </span>
        </div>
        <span className="text-[10px] font-mono font-semibold text-slate-400 uppercase tracking-wider">
          {theme.ruleTag}
        </span>
      </div>
    </div>
  );
}

export function RecordedLabel({ value }: { value: string }) {
  const isDemo = /^DEMO ONLY:\s*/i.test(value);
  const label = value.replace(/^DEMO ONLY:\s*/i, "");
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      {label}
      {isDemo && (
        <Badge
          variant="outline"
          className="border-violet-200 bg-violet-50 px-1.5 py-0 text-xs text-violet-800"
        >
          Sample
        </Badge>
      )}
    </span>
  );
}

export function getRelationshipMeta(relationship: string) {
  if (relationship === "explicit_source_disease_case" || relationship === "same_livestock") {
    return {
      label: "Same Animal",
      tag: "Same Animal",
      description:
        "The same identified animal was reported sick and later recorded dead within 30 days. Timing alone does not prove the disease caused the death.",
      actionText: "Check the animal's treatment and health records.",
      badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
      dotClass: "bg-emerald-500",
      cardBorder: "border-emerald-200/80 hover:border-emerald-300",
    };
  }
  if (relationship === "same_herd") {
    return {
      label: "Disease Report and Death in Same Herd",
      tag: "Same Herd",
      description:
        "A death was recorded in the same herd within 30 days of a disease report. The timing alone does not prove the two are connected.",
      actionText: "Review both records and ask field staff whether other animals need attention.",
      badgeClass: "bg-indigo-50 text-indigo-800 border-indigo-200",
      dotClass: "bg-indigo-500",
      cardBorder: "border-indigo-200/80 hover:border-indigo-300",
    };
  }
  return {
    label: "Disease Report and Death in Same Barangay",
    tag: "Same Barangay",
    description:
      "An animal died in this barangay within 30 days of a disease report on a nearby farm. This timing alone does not prove a connection.",
    actionText: "Review both records and ask field staff to check the nearby farms.",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    dotClass: "bg-slate-400",
    cardBorder: "border-slate-200/80 hover:border-slate-300",
  };
}

export function AssociationEventCard({
  event,
}: {
  event: SurveillanceResponse["associations"]["events"][number];
}) {
  const meta = getRelationshipMeta(event.relationship);
  const diseaseBarangay = event.disease_barangay || "Unrecorded Barangay";
  const mortalityBarangay = event.mortality_barangay || "Unrecorded Barangay";
  const sameBarangay =
    diseaseBarangay === mortalityBarangay && diseaseBarangay !== "Unrecorded Barangay";
  const sameFarmer =
    event.disease_farmer &&
    event.mortality_farmer &&
    event.disease_farmer === event.mortality_farmer;

  return (
    <article
      className={`rounded-2xl border bg-white p-3.5 sm:p-4.5 transition-all duration-200 shadow-2xs hover:shadow-xs ${meta.cardBorder}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-2.5 pb-2.5 sm:pb-3 border-b border-slate-100 min-w-0">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 min-w-0">
          <Badge
            variant="outline"
            className={`gap-1.5 px-2.5 sm:px-3 py-1 text-xs font-bold rounded-full shrink-0 ${meta.badgeClass}`}
          >
            <span className={`size-1.5 sm:size-2 rounded-full ${meta.dotClass}`} />
            {meta.label}
          </Badge>
          <div className="flex items-center gap-1 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200/80 rounded-md px-2 py-0.5 sm:px-2.5 sm:py-1 shrink-0">
            <Clock className="size-3.5 text-slate-500 shrink-0" />
            <span>
              {formatNumber(event.days_between)}{" "}
              {event.days_between === 1 ? "day" : "days"} elapsed
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs min-w-0">
          <span
            className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 sm:px-2.5 py-0.5 sm:py-1 font-medium text-slate-700 max-w-[200px] sm:max-w-xs truncate shrink-0"
            title={
              sameBarangay ? diseaseBarangay : `${diseaseBarangay} → ${mortalityBarangay}`
            }
          >
            <MapPin className="size-3.5 text-slate-500 shrink-0" />
            <span className="truncate">
              {sameBarangay
                ? diseaseBarangay
                : `${diseaseBarangay} → ${mortalityBarangay}`}
            </span>
          </span>
          {(event.disease_farmer || event.mortality_farmer) && (
            <span
              className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 sm:px-2.5 py-0.5 sm:py-1 font-medium text-slate-700 max-w-[200px] sm:max-w-xs truncate shrink-0"
              title={
                sameFarmer
                  ? event.disease_farmer || undefined
                  : [event.disease_farmer, event.mortality_farmer]
                      .filter(Boolean)
                      .join(" / ")
              }
            >
              <User className="size-3.5 text-slate-500 shrink-0" />
              <span className="truncate">
                {sameFarmer
                  ? event.disease_farmer
                  : [event.disease_farmer, event.mortality_farmer]
                      .filter(Boolean)
                      .join(" / ")}
              </span>
            </span>
          )}
        </div>
      </div>

      <div className="mt-3.5 grid grid-cols-1 2xl:grid-cols-[1fr_auto_1fr] items-stretch gap-2.5 sm:gap-3 min-w-0">
        <div className="flex flex-col justify-between rounded-xl border border-amber-200/80 bg-gradient-to-br from-amber-50/60 via-amber-50/20 to-white p-3 sm:p-3.5 shadow-2xs min-w-0">
          <div className="space-y-1 sm:space-y-1.5 min-w-0">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-900 shrink-0">
                <Stethoscope className="size-3.5 sm:size-4 text-amber-700 shrink-0" />
                1. Disease Report
              </span>
              <span className="font-mono text-xs font-bold text-slate-600 bg-white border border-slate-200 rounded px-1.5 py-0.5 shadow-2xs shrink-0">
                {event.disease_record}
              </span>
            </div>
            <div className="pt-0.5 sm:pt-1 min-w-0">
              <div className="text-sm sm:text-base font-bold text-slate-900 leading-snug break-words">
                <RecordedLabel value={event.recorded_classification} />
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Calendar className="size-3.5 text-slate-400 shrink-0" />
                <span>Recorded: {formatDate(event.disease_date)}</span>
              </div>
            </div>
          </div>

          <div className="mt-2.5 border-t border-amber-200/60 pt-2 text-xs text-slate-600 space-y-1 min-w-0">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <span className="text-slate-500 font-medium shrink-0">Barangay:</span>
              <span className="font-bold text-slate-800 truncate text-right min-w-0">
                {diseaseBarangay}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 min-w-0">
              <span className="text-slate-500 font-medium shrink-0">Farmer:</span>
              <span className="font-semibold text-slate-800 truncate text-right min-w-0">
                {event.disease_farmer || "Unlinked"}
              </span>
            </div>
          </div>
        </div>

        <div className="hidden 2xl:flex flex-col items-center justify-center px-0.5">
          <div className="flex flex-col items-center gap-1">
            <div className="h-5 w-px bg-slate-200" />
            <div className="flex size-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-2xs">
              <ArrowRight className="size-3.5 text-rose-600" />
            </div>
            <span className="text-xs font-black text-slate-500 uppercase tracking-tight whitespace-nowrap bg-slate-100 rounded-full px-2 py-0.5">
              +{event.days_between}d
            </span>
            <div className="h-5 w-px bg-slate-200" />
          </div>
        </div>

        <div className="flex 2xl:hidden items-center justify-center -my-0.5 py-0.5 z-10">
          <div className="flex items-center gap-1.5 text-xs font-bold text-rose-800 bg-rose-50/95 border border-rose-200 shadow-2xs rounded-full px-3 py-1">
            <Clock className="size-3.5 text-rose-500 shrink-0" />
            <span>
              +{event.days_between} {event.days_between === 1 ? "day" : "days"} later
            </span>
            <ArrowDown className="size-3.5 text-rose-600 shrink-0" />
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-rose-200/80 bg-gradient-to-br from-rose-50/60 via-rose-50/20 to-white p-3 sm:p-3.5 shadow-2xs min-w-0">
          <div className="space-y-1 sm:space-y-1.5 min-w-0">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-900 shrink-0">
                <AlertTriangle className="size-3.5 sm:size-4 text-rose-700 shrink-0" />
                2. Mortality Event
              </span>
              <span className="font-mono text-xs font-bold text-slate-600 bg-white border border-slate-200 rounded px-1.5 py-0.5 shadow-2xs shrink-0">
                {event.mortality_record}
              </span>
            </div>
            <div className="pt-0.5 sm:pt-1 min-w-0">
              <div className="text-sm sm:text-base font-bold text-slate-900 leading-snug break-words">
                <RecordedLabel value={event.recorded_cause} />
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Calendar className="size-3.5 text-slate-400 shrink-0" />
                <span>Recorded: {formatDate(event.mortality_date)}</span>
              </div>
            </div>
          </div>

          <div className="mt-2.5 border-t border-rose-200/60 pt-2 text-xs text-slate-600 space-y-1 min-w-0">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <span className="text-slate-500 font-medium shrink-0">Barangay:</span>
              <span className="font-bold text-slate-800 truncate text-right min-w-0">
                {mortalityBarangay}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 min-w-0">
              <span className="text-slate-500 font-medium shrink-0">Farmer:</span>
              <span className="font-semibold text-slate-800 truncate text-right min-w-0">
                {event.mortality_farmer || "Unlinked"}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3 rounded-xl bg-slate-50/90 border border-slate-200/70 p-2.5 sm:p-3 text-xs leading-relaxed text-slate-700 space-y-2 min-w-0">
        <div className="flex items-start gap-2 min-w-0">
          <Info className="size-4 text-rose-700 shrink-0 mt-0.5" />
          <div className="min-w-0 break-words">
            <span className="font-bold text-slate-900">{meta.tag}: </span>
            {meta.description}
          </div>
        </div>
        <div className="flex flex-wrap sm:flex-nowrap items-start sm:items-center gap-1.5 text-xs font-semibold text-rose-950 bg-rose-50/90 border border-rose-200/60 rounded-lg px-2.5 py-1.5 min-w-0">
          <span className="font-bold uppercase tracking-wider text-[10px] font-mono text-rose-700 shrink-0">
            Field Action:
          </span>
          <span className="min-w-0 break-words">{meta.actionText}</span>
        </div>
      </div>
    </article>
  );
}
