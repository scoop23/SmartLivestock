"use client";

import { DiseaseCaseFollowUp } from "@/components/disease-case-follow-up";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DialogTitle } from "@/components/ui/dialog";
import {
  AlertTriangle,
  ArrowLeft,
  Beef,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ExternalLink,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Skull,
  Stethoscope,
  Tag,
  User,
} from "lucide-react";
import { BIOSECURITY_LABELS } from "../sibat-inspection-constants";
import type { SibatValidationRecord } from "../sibat-inspection-dialog";

export function DiseaseReadOnlyDetails({
  record,
  photoUrl,
  onClose,
  onOpenPhoto,
}: {
  record: SibatValidationRecord;
  photoUrl: string;
  onClose: () => void;
  onOpenPhoto: () => void;
}) {
  const isApproved = record.status === "APPROVED";
  const isForwarded = record.status === "VERIFIED";
  const inspection = record.inspection;
  const severity = inspection?.severity
    ? inspection.severity.charAt(0) + inspection.severity.slice(1).toLowerCase()
    : "Not recorded";
  const biosecurity = inspection?.biosecurityAction
    ? BIOSECURITY_LABELS[inspection.biosecurityAction] ?? "Not recorded"
    : "Not recorded";
  const statusLabel = isApproved
    ? "MAO Approved"
    : isForwarded
      ? "Under MAO Review"
      : "Needs Review";

  return (
    <div className="w-full min-w-0 max-w-full space-y-3 overflow-x-hidden bg-slate-50 p-2.5 sm:space-y-4 sm:p-5">
      <p id="sibat-inspection-description" className="sr-only">
        Reported animal information, field inspection findings, and case follow-up history.
      </p>
      <Button
        type="button"
        variant="ghost"
        onClick={onClose}
        className="h-8 gap-2 px-2 text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-200"
      >
        <ArrowLeft className="size-4" /> Back to Disease Reports
      </Button>

      <header className="flex flex-col gap-3 rounded-xl bg-gradient-to-r from-[#12365f] to-[#1e4e80] p-3.5 pr-10 text-white shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-4 sm:px-6 sm:pr-14">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <span className="grid size-11 sm:size-16 shrink-0 place-items-center rounded-full bg-sky-400/25 text-white">
            <Stethoscope className="size-6 sm:size-8" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wide text-sky-100">
              Disease Report · {record.id}
            </p>
            <DialogTitle className="mt-0.5 text-base sm:text-xl md:text-2xl font-black leading-tight text-white break-words">
              Field Inspection Details
            </DialogTitle>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-sm text-sky-100">
              <span>
                <strong>Farmer:</strong> {record.farmerName}
              </span>
              <span className="hidden sm:inline">|</span>
              <span>
                <strong>Barangay:</strong> {record.barangayName}
              </span>
            </div>
          </div>
        </div>
        <Badge className="w-fit shrink-0 border border-amber-300 bg-amber-50 px-2.5 sm:px-3 py-1 sm:py-1.5 text-xs sm:text-sm font-bold text-amber-950">
          <Clock className="mr-1.5 size-3.5 sm:size-4" />
          {statusLabel}
        </Badge>
      </header>

      <section
        className={`flex items-center gap-3 rounded-xl border p-3 sm:p-3.5 sm:px-5 ${isApproved ? "border-emerald-200 bg-emerald-50 text-emerald-950" : "border-sky-200 bg-sky-50 text-sky-950"}`}
      >
        <span
          className={`grid size-10 sm:size-12 shrink-0 place-items-center rounded-full ${isApproved ? "bg-emerald-100 text-emerald-700" : "bg-sky-100 text-sky-700"}`}
        >
          <ShieldCheck className="size-6 sm:size-7" />
        </span>
        <div className="min-w-0">
          <h3 className="text-xs sm:text-base font-bold">
            {isApproved
              ? "MAO Review Completed"
              : isForwarded
                ? "Field Inspection Completed"
                : "Field Inspection Pending"}
          </h3>
          <p
            className={`text-xs sm:text-sm leading-relaxed ${isApproved ? "text-emerald-900" : "text-sky-900"}`}
          >
            {isApproved
              ? "The report was approved by MAO."
              : isForwarded
                ? "A field reviewer checked this report and sent it to the MAO for review."
                : "This report is awaiting an on-site field inspection."}
          </p>
        </div>
      </section>

      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5 sm:p-5">
        <h3 className="flex items-center gap-2 text-base sm:text-lg font-bold text-slate-900">
          <User className="size-5 sm:size-6 text-blue-700 shrink-0" />
          1. Animal &amp; Farmer Information
        </h3>
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4 sm:gap-2.5">
          {[
            {
              label: "Ear Tag Number",
              value: record.livestockTag || "Not recorded",
              icon: <Tag className="size-5 sm:size-6" />,
            },
            {
              label: "Animal / Species",
              value: `${record.livestockType || "Livestock"}${record.livestockBreed ? ` (${record.livestockBreed})` : ""}`,
              icon: <Beef className="size-5 sm:size-6" />,
            },
            {
              label: "Farmer",
              value: record.farmerName || "Registered Farmer",
              icon: <User className="size-5 sm:size-6" />,
            },
            {
              label: "Barangay",
              value: record.barangayName || "Not recorded",
              icon: <MapPin className="size-5 sm:size-6" />,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2.5 sm:p-3"
            >
              <span className="shrink-0 text-blue-700">{item.icon}</span>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] sm:text-xs font-semibold text-slate-500">
                  {item.label}
                </p>
                <p className="font-bold text-slate-900 text-xs sm:text-sm break-words">
                  {item.value}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <div>
          <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <ClipboardCheck className="size-6 text-blue-700" />
            2. Reported Health Concerns
          </h3>
          <p className="ml-8 text-sm text-slate-600">
            Reported by the farmer — not a confirmed diagnosis.
          </p>
        </div>
        {record.farmerSymptoms.length ? (
          <div className="flex flex-wrap gap-2 pl-1 sm:pl-8">
            {record.farmerSymptoms.map((symptom) => (
              <Badge
                key={symptom}
                className="border border-rose-200 bg-rose-50 px-3 py-1.5 text-sm font-bold text-rose-900"
              >
                {symptom}
              </Badge>
            ))}
          </div>
        ) : (
          <p className="pl-1 text-sm text-slate-600 sm:pl-8">
            {record.farmerDescription || record.name || "No health concerns were recorded."}
          </p>
        )}
        <p className="pl-1 text-xs text-slate-500 sm:pl-8">
          Reported {record.reportedDate} · {record.reportedCount} head
          {record.reportedCount === 1 ? "" : "s"}
        </p>
      </section>

      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <ShieldCheck className="size-6 text-blue-700" />
          3. Field Inspection
        </h3>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-2.5">
            <p className="flex items-center gap-2 text-sm text-slate-800">
              <CheckCircle2
                className={`size-5 ${inspection?.tagConfirmed ? "text-emerald-600" : "text-slate-400"}`}
              />
              Ear tag {inspection?.tagConfirmed ? "checked and verified" : "not verified"}.
            </p>
            <p className="flex items-center gap-2 text-sm text-slate-800">
              <CheckCircle2
                className={`size-5 ${inspection?.countConfirmed ? "text-emerald-600" : "text-slate-400"}`}
              />
              Physical count{" "}
              {inspection?.countConfirmed
                ? `checked (${inspection.confirmedCount} head${inspection.confirmedCount === 1 ? "" : "s"})`
                : "not verified"}
              .
            </p>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs font-semibold text-slate-600">Body Temperature</p>
              <p className="font-bold text-slate-900">
                {inspection?.temperatureCelsius
                  ? `${inspection.temperatureCelsius} °C`
                  : "Not recorded"}
              </p>
            </div>
          </div>
          <div className="space-y-2.5 border-slate-200 lg:border-l lg:pl-4">
            <h4 className="font-bold text-slate-900">Field Observations</h4>
            <p className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800">
              {inspection?.remarks || "No field observations recorded."}
            </p>
            <div className="flex flex-wrap gap-2 text-xs font-bold">
              <span className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-amber-950">
                <AlertTriangle className="mr-1 inline size-4" />
                Severity: {severity}
              </span>
              <span className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-950">
                <ShieldCheck className="mr-1 inline size-4" />
                Biosecurity Action: {biosecurity}
              </span>
              {inspection?.fmdAssessment === "SUSPECTED" && (
                <span className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-rose-950">
                  <ShieldAlert className="mr-1 inline size-4 text-rose-700" />
                  Suspected FMD Flagged
                </span>
              )}
            </div>
          </div>
        </div>
        {photoUrl ? (
          <div className="grid gap-3 border-t border-slate-200 pt-3 sm:grid-cols-[220px_minmax(0,1fr)]">
            <button
              type="button"
              onClick={onOpenPhoto}
              className="h-32 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 sm:h-28"
            >
              <img
                src={photoUrl}
                alt={`Inspection photo for ${record.livestockTag}`}
                className="size-full object-cover"
              />
            </button>
            <div className="flex flex-col justify-center rounded-xl border border-slate-200 bg-slate-50 p-3">
              <h4 className="font-bold text-slate-900">Inspection Photo</h4>
              <p className="text-sm text-slate-600">
                Photo taken during the on-farm inspection.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={onOpenPhoto}
                className="mt-2 w-fit border-sky-200 text-sky-800"
              >
                <ExternalLink className="mr-2 size-4" />
                View Full Photo
              </Button>
            </div>
          </div>
        ) : null}
      </section>

      <section className="space-y-2 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <ClipboardCheck className="size-6 text-blue-700" />
          4. Follow-up & Case Status
        </h3>
        <Badge className="border border-amber-200 bg-amber-50 px-3 py-1.5 text-sm font-bold text-amber-950">
          <Clock className="mr-1.5 size-4" />
          {isApproved
            ? "Awaiting Case Resolution"
            : isForwarded
              ? "Awaiting MAO Decision"
              : "Awaiting Field Inspection"}
        </Badge>
        {isForwarded ? (
          <div className="space-y-1">
            <h4 className="text-sm font-semibold text-slate-900">
              Follow-up and case resolution
            </h4>
            <p className="text-sm text-slate-700">
              No case resolution recorded yet. Follow-up records and the final outcome will appear
              here after MAO review.
            </p>
          </div>
        ) : isApproved ? (
          <>
            <p className="text-sm text-slate-700">
              The report is approved. The case outcome can be recorded separately.
            </p>
            <DiseaseCaseFollowUp key={record.id} caseId={record.id} />
          </>
        ) : (
          <p className="text-sm text-slate-700">
            Case follow-up becomes available after the report is reviewed.
          </p>
        )}
      </section>

      <details className="group rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <summary className="flex cursor-pointer list-none items-center gap-3 font-bold text-slate-900 [&::-webkit-details-marker]:hidden">
          <Calendar className="size-6 text-blue-800" />
          <span className="flex-1">
            Inspection History
            <small className="block font-normal text-slate-600">
              View remarks and updates
            </small>
          </span>
          <span
            aria-hidden="true"
            className="text-xl text-slate-500 transition-transform group-open:rotate-180"
          >
            ⌄
          </span>
        </summary>
        <div className="mt-4 space-y-2 border-t border-slate-200 pt-3 text-sm text-slate-700">
          <p>
            <strong>Inspected by:</strong> {inspection?.verifiedBy || "Not recorded"}
          </p>
          <p>
            <strong>Inspection date:</strong>{" "}
            {inspection?.verifiedAt
              ? new Date(inspection.verifiedAt).toLocaleString()
              : "Not recorded"}
          </p>
          <p>
            <strong>Remarks:</strong> {inspection?.remarks || "No inspection remarks recorded."}
          </p>
        </div>
      </details>

      <div className="flex justify-end pt-1">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="w-full sm:w-auto min-h-10 justify-center"
        >
          Close
        </Button>
      </div>
    </div>
  );
}

export function MortalityReadOnlyDetails({
  record,
  photoUrl,
  onClose,
  onOpenPhoto,
}: {
  record: SibatValidationRecord;
  photoUrl: string;
  onClose: () => void;
  onOpenPhoto: () => void;
}) {
  const isApproved = record.status === "APPROVED";
  const isForwarded = record.status === "VERIFIED";
  const inspection = record.inspection;
  const biosecurity = inspection?.biosecurityAction
    ? BIOSECURITY_LABELS[inspection.biosecurityAction] ?? "Not recorded"
    : "Not recorded";
  const statusLabel = isApproved
    ? "MAO Approved"
    : isForwarded
      ? "Under MAO Review"
      : "Reviewed";

  return (
    <div className="w-full min-w-0 max-w-full space-y-3 overflow-x-hidden bg-slate-50 p-2.5 sm:space-y-4 sm:p-5">
      <p id="sibat-inspection-description" className="sr-only">
        Reported mortality information, field inspection findings, and review status.
      </p>
      <Button
        type="button"
        variant="ghost"
        onClick={onClose}
        className="h-8 gap-2 px-2 text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-200"
      >
        <ArrowLeft className="size-4" /> Back to Mortality Reports
      </Button>

      <header className="flex flex-col gap-3 rounded-xl bg-gradient-to-r from-[#12365f] to-[#1e4e80] p-3.5 pr-10 text-white shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-4 sm:px-6 sm:pr-14">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <span className="grid size-11 sm:size-16 shrink-0 place-items-center rounded-full bg-rose-500/30 text-white">
            <Skull className="size-6 sm:size-8" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wide text-blue-100">
              Mortality Report · {record.id}
            </p>
            <DialogTitle className="mt-0.5 text-base sm:text-xl md:text-2xl font-black leading-tight text-white break-words">
              Field Inspection Details
            </DialogTitle>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-sm text-blue-100">
              <span>
                <strong>Farmer:</strong> {record.farmerName}
              </span>
              <span className="hidden sm:inline">|</span>
              <span>
                <strong>Barangay:</strong> {record.barangayName}
              </span>
            </div>
          </div>
        </div>
        <Badge className="w-fit shrink-0 border border-amber-300 bg-amber-50 px-2.5 sm:px-3 py-1 sm:py-1.5 text-xs sm:text-sm font-bold text-amber-950">
          <Clock className="mr-1.5 size-3.5 sm:size-4" />
          {statusLabel}
        </Badge>
      </header>

      <section
        className={`flex items-center gap-3 rounded-xl border p-3 sm:p-3.5 sm:px-5 ${isApproved ? "border-emerald-200 bg-emerald-50 text-emerald-950" : "border-sky-200 bg-sky-50 text-sky-950"}`}
      >
        <span
          className={`grid size-10 sm:size-12 shrink-0 place-items-center rounded-full ${isApproved ? "bg-emerald-100 text-emerald-700" : "bg-sky-100 text-sky-700"}`}
        >
          <ShieldCheck className="size-6 sm:size-7" />
        </span>
        <div className="min-w-0">
          <h3 className="text-xs sm:text-base font-bold">
            {isApproved ? "MAO Review Completed" : "Field Inspection Completed"}
          </h3>
          <p
            className={`text-xs sm:text-sm leading-relaxed ${isApproved ? "text-emerald-900" : "text-sky-900"}`}
          >
            {isApproved
              ? "The mortality report was approved by MAO."
              : "A field reviewer checked this mortality report and sent it to the MAO for review."}
          </p>
        </div>
      </section>

      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5 sm:p-5">
        <h3 className="flex items-center gap-2 text-base sm:text-lg font-bold text-slate-900">
          <User className="size-5 sm:size-6 text-blue-700 shrink-0" />
          1. Animal &amp; Farmer Information
        </h3>
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4 sm:gap-2.5">
          {[
            {
              label: "Ear Tag Number",
              value: record.livestockTag || "Not recorded",
              icon: <Tag className="size-5 sm:size-6" />,
            },
            {
              label: "Animal / Species",
              value: `${record.livestockType || "Livestock"}${record.livestockBreed ? ` (${record.livestockBreed})` : ""}`,
              icon: <Beef className="size-5 sm:size-6" />,
            },
            {
              label: "Farmer",
              value: record.farmerName || "Registered Farmer",
              icon: <User className="size-5 sm:size-6" />,
            },
            {
              label: "Barangay",
              value: record.barangayName || "Not recorded",
              icon: <MapPin className="size-5 sm:size-6" />,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2.5 sm:p-3"
            >
              <span className="shrink-0 text-blue-700">{item.icon}</span>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] sm:text-xs font-semibold text-slate-500">
                  {item.label}
                </p>
                <p className="font-bold text-slate-900 text-xs sm:text-sm break-words">
                  {item.value}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5 sm:p-5">
        <div>
          <h3 className="flex items-center gap-2 text-base sm:text-lg font-bold text-slate-900">
            <Skull className="size-5 sm:size-6 text-rose-700 shrink-0" />
            2. Reported Mortality
          </h3>
          <p className="ml-7 sm:ml-8 text-xs sm:text-sm text-slate-600">
            Reported by the farmer — the cause has not been independently diagnosed.
          </p>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="min-w-0 rounded-xl border border-rose-200 bg-rose-50 p-3">
            <p className="text-[10px] sm:text-xs font-semibold text-rose-700 uppercase">
              Reported Cause of Death
            </p>
            <p className="font-bold text-slate-900 text-xs sm:text-sm break-words">
              {record.name || "Not recorded"}
            </p>
          </div>
          <div className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase">
              Reported Dead Count
            </p>
            <p className="font-bold text-slate-900 text-xs sm:text-sm">
              {record.reportedCount} head{record.reportedCount === 1 ? "" : "s"}
            </p>
          </div>
        </div>
        <p className="text-xs sm:text-sm italic text-slate-700">
          “{record.farmerDescription || "No additional statement provided."}”
        </p>
        <p className="text-[11px] sm:text-xs text-slate-500">Reported {record.reportedDate}</p>
      </section>

      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <ShieldCheck className="size-6 text-blue-700" />
          3. Field Inspection
        </h3>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-2.5">
            <p className="flex items-center gap-2 text-sm text-slate-800">
              <CheckCircle2
                className={`size-5 ${inspection?.tagConfirmed ? "text-emerald-600" : "text-slate-400"}`}
              />
              Ear tag {inspection?.tagConfirmed ? "checked and verified" : "not verified"}.
            </p>
            <p className="flex items-center gap-2 text-sm text-slate-800">
              <CheckCircle2
                className={`size-5 ${inspection?.countConfirmed ? "text-emerald-600" : "text-slate-400"}`}
              />
              Physical count{" "}
              {inspection?.countConfirmed
                ? `checked (${inspection.confirmedCount} head${inspection.confirmedCount === 1 ? "" : "s"})`
                : "not verified"}
              .
            </p>
          </div>
          <div className="space-y-2.5 border-slate-200 lg:border-l lg:pl-4">
            <h4 className="font-bold text-slate-900">Field Observations</h4>
            <div>
              <p className="mb-1 text-xs font-semibold text-slate-600">
                Farmer/witness-reported signs before death
              </p>
              <p className="text-sm text-slate-800">
                {inspection?.confirmedSymptoms?.length
                  ? inspection.confirmedSymptoms.join(", ")
                  : "Not recorded / unknown"}
              </p>
            </div>
            <p className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800">
              {inspection?.remarks || "No field observations recorded."}
            </p>
            <div className="flex flex-wrap gap-2 text-xs font-bold">
              <span className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-950">
                <ShieldCheck className="mr-1 inline size-4" />
                Biosecurity Action: {biosecurity}
              </span>
            </div>
          </div>
        </div>
        {photoUrl ? (
          <div className="grid gap-3 border-t border-slate-200 pt-3 sm:grid-cols-[220px_minmax(0,1fr)]">
            <button
              type="button"
              onClick={onOpenPhoto}
              className="h-32 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 sm:h-28"
            >
              <img
                src={photoUrl}
                alt={`Mortality report photo for ${record.livestockTag}`}
                className="size-full object-cover"
              />
            </button>
            <div className="flex flex-col justify-center rounded-xl border border-slate-200 bg-slate-50 p-3">
              <h4 className="font-bold text-slate-900">Report / Inspection Photo</h4>
              <p className="text-sm text-slate-600">
                Photo evidence attached to this mortality report.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={onOpenPhoto}
                className="mt-2 w-fit border-sky-200 text-sky-800"
              >
                <ExternalLink className="mr-2 size-4" />
                View Full Photo
              </Button>
            </div>
          </div>
        ) : null}
      </section>

      <section className="space-y-2 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <ClipboardCheck className="size-6 text-blue-700" />
          4. Review Status
        </h3>
        <Badge className="border border-amber-200 bg-amber-50 px-3 py-1.5 text-sm font-bold text-amber-950">
          <Clock className="mr-1.5 size-4" />
          {isApproved ? "MAO Approved" : "Awaiting MAO Decision"}
        </Badge>
        <p className="text-sm text-slate-700">
          {isApproved
            ? "The mortality report has completed review."
            : "The field inspection was forwarded to the MAO for final review."}
        </p>
      </section>

      <details className="group rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <summary className="flex cursor-pointer list-none items-center gap-3 font-bold text-slate-900 [&::-webkit-details-marker]:hidden">
          <Calendar className="size-6 text-blue-800" />
          <span className="flex-1">
            Inspection History
            <small className="block font-normal text-slate-600">
              View remarks and updates
            </small>
          </span>
          <span
            aria-hidden="true"
            className="text-xl text-slate-500 transition-transform group-open:rotate-180"
          >
            ⌄
          </span>
        </summary>
        <div className="mt-4 space-y-2 border-t border-slate-200 pt-3 text-sm text-slate-700">
          <p>
            <strong>Inspected by:</strong> {inspection?.verifiedBy || "Not recorded"}
          </p>
          <p>
            <strong>Inspection date:</strong>{" "}
            {inspection?.verifiedAt
              ? new Date(inspection.verifiedAt).toLocaleString()
              : "Not recorded"}
          </p>
          <p>
            <strong>Remarks:</strong> {inspection?.remarks || "No inspection remarks recorded."}
          </p>
        </div>
      </details>

      <div className="flex justify-end pt-1">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="w-full sm:w-auto min-h-10 justify-center"
        >
          Close
        </Button>
      </div>
    </div>
  );
}
