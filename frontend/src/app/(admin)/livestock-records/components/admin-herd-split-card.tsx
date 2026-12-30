"use client";

import { getDefaultAvatarForSpecies } from "@/app/(farmer)/livestock-inventory/livestock-inventory";
import type { BatchItem } from "../page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  Building2,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  ImageIcon,
  MapPin,
  QrCode,
  ShieldCheck,
  User,
} from "lucide-react";
import Image from "next/image";
import React, { useMemo, useState } from "react";

export interface BatchPage {
  count: number;
  results: BatchItem[];
  summary: {
    totalAnimals: number | null;
    totalHerds: number;
    approvedAnimals: number;
    pendingAnimals: number;
    verifiedAnimals: number;
    revisionAnimals: number;
    rejectedAnimals: number;
  };
}

export const CowIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-1.5-11 0-.2-.6-1.5-2-3-2C1 5 .5 6.5 1 8c.8 2.3 2.5 3.5 4 4 .2 3.5 2.5 6 7 6s6.8-2.5 7-6c1.5-.5 3.2-1.7 4-4 .5-1.5 0-3-1-3Z" />
    <path d="M7 15v4" />
    <path d="M17 15v4" />
    <path d="M9 18h6" />
    <circle cx="9" cy="11" r="1" fill="currentColor" />
    <circle cx="15" cy="11" r="1" fill="currentColor" />
  </svg>
);

export function AdminHerdSplitCard({
  batch,
  isSelected,
  onSelect,
  onViewQr,
  getStatusBadge,
}: {
  batch: BatchItem;
  isSelected: boolean;
  onSelect: () => void;
  onViewQr: () => void;
  getStatusBadge: (status?: string) => React.ReactNode;
}) {
  const photos = useMemo(() => {
    const list = [
      ...(batch.photos && batch.photos.length > 0 ? batch.photos : []),
      ...(batch.photo_url ? [batch.photo_url] : []),
      ...((batch.animals || []).map((a) => a.photo_url).filter(Boolean) as string[]),
    ];

    const seen = new Set<string>();
    const result: string[] = [];
    for (const rawUrl of list) {
      if (!rawUrl) continue;
      let norm = rawUrl.trim();
      try {
        const parsed = new URL(norm, "http://localhost");
        norm = parsed.pathname;
      } catch {
        // use rawUrl
      }
      if (!seen.has(norm)) {
        seen.add(norm);
        result.push(rawUrl);
      }
    }
    return result;
  }, [batch.photos, batch.photo_url, batch.animals]);

  const [photoIndex, setPhotoIndex] = useState(0);
  const avatar = getDefaultAvatarForSpecies(batch.livestock_type_name);
  const hasPhotos = photos.length > 0;
  const currentPhoto = hasPhotos ? photos[photoIndex % photos.length] : null;

  const handlePrevPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPhotoIndex((prev) => (prev > 0 ? prev - 1 : photos.length - 1));
  };

  const handleNextPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPhotoIndex((prev) => (prev < photos.length - 1 ? prev + 1 : 0));
  };

  const headCount = batch.total_animals || batch.animals?.length || 0;
  const avgWeight = batch.average_weight ? Number(batch.average_weight) : null;
  const sibatCheckedCount = (batch.verified_animals ?? 0) + (batch.approved_animals ?? 0);
  const verificationProgress =
    headCount > 0 ? Math.round((sibatCheckedCount / headCount) * 100) : 0;

  const formattedPen = batch.housing_pen
    ? batch.housing_pen.toLowerCase().startsWith("pen")
      ? batch.housing_pen
      : `Pen ${batch.housing_pen}`
    : null;

  return (
    <Card
      onClick={onSelect}
      className={cn(
        "group cursor-pointer overflow-hidden rounded-2xl border transition-all duration-200 flex flex-col sm:flex-row justify-between backdrop-blur-xs hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98]",
        isSelected
          ? "border-emerald-600 bg-emerald-50/60 ring-2 ring-emerald-500/30 shadow-md"
          : "border-slate-200/90 bg-white/95 hover:border-emerald-400",
      )}
    >
      <div className="relative aspect-[21/9] sm:aspect-auto sm:w-48 md:w-52 lg:w-56 sm:self-stretch min-h-[150px] sm:min-h-full shrink-0 overflow-hidden bg-gradient-to-br from-slate-900 to-slate-800">
        {currentPhoto ? (
          <Image
            src={currentPhoto}
            alt={batch.batch_name || `${batch.livestock_type_name} herd`}
            fill
            unoptimized
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-emerald-950 via-teal-900 to-slate-900 p-3 text-white">
            <span className="text-3xl drop-shadow-md">{avatar.emoji}</span>
            <span className="mt-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
              {batch.livestock_type_name}
            </span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/10" />

        <div className="absolute left-2.5 right-2.5 top-2.5 flex items-center justify-between gap-1.5 z-10">
          <Badge className="rounded-full border border-white/20 bg-black/60 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
            {batch.livestock_type_name}
          </Badge>
          {isSelected && (
            <Badge className="bg-emerald-700 text-white font-bold text-[9px] gap-1 px-1.5 py-0.5 shadow-xs">
              <Check className="size-2.5 stroke-[3]" /> Selected
            </Badge>
          )}
        </div>

        {photos.length > 1 && (
          <div className="absolute inset-y-0 left-1 right-1 flex items-center justify-between z-20 pointer-events-none">
            <button
              type="button"
              aria-label="Previous herd picture"
              onClick={handlePrevPhoto}
              className="pointer-events-auto flex size-6 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition-all hover:bg-black/90 hover:scale-110 shadow-xs"
            >
              <ChevronLeft className="size-3 stroke-[2.5]" />
            </button>
            <button
              type="button"
              aria-label="Next herd picture"
              onClick={handleNextPhoto}
              className="pointer-events-auto flex size-6 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition-all hover:bg-black/90 hover:scale-110 shadow-xs"
            >
              <ChevronRight className="size-3 stroke-[2.5]" />
            </button>
          </div>
        )}

        <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-white z-10">
          {photos.length > 0 ? (
            <div className="flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-[9px] font-semibold backdrop-blur-md">
              <Camera className="size-3 text-emerald-400" />
              <span>
                {(photoIndex % photos.length) + 1} of {photos.length}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-[9px] font-medium text-emerald-300">
              <ImageIcon className="size-3" />
              <span>Preset avatar</span>
            </div>
          )}
          <span className="sm:hidden rounded-md bg-white/90 px-1.5 py-0.5 font-mono text-[9px] font-bold text-slate-900 shadow-2xs">
            {batch.batch_code}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-3 sm:p-3.5 space-y-2 min-w-0">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="text-sm font-bold text-slate-950 group-hover:text-emerald-800 transition-colors line-clamp-1">
                  {batch.batch_name || `${batch.livestock_type_name} Herd`}
                </h3>
                <span className="inline-block rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-700 border border-slate-200 shrink-0">
                  {batch.batch_code}
                </span>
              </div>
            </div>
            <div className="shrink-0">{getStatusBadge(batch.review_status)}</div>
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1 font-bold text-slate-800">
              <User className="size-3.5 shrink-0 text-slate-400" />
              <span>{batch.farmer_name}</span>
            </span>
            <span className="text-slate-300">•</span>
            <span className="inline-flex items-center gap-1 text-slate-600">
              <MapPin className="size-3.5 shrink-0 text-emerald-700" />
              <span>{batch.barangay_name || "Padre Garcia"}</span>
            </span>
            {formattedPen && (
              <>
                <span className="text-slate-300">•</span>
                <span className="inline-flex items-center gap-1 text-slate-500 font-medium">
                  <Building2 className="size-3 shrink-0 text-slate-400" />
                  <span>{formattedPen}</span>
                </span>
              </>
            )}
          </div>

          <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-2">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-800">
              <span className="flex items-center gap-1">
                <ShieldCheck className="size-3.5 text-emerald-600" />
                <span>Field Verification</span>
              </span>
              <span
                className={`font-bold ${batch.review_status === "APPROVED" ? "text-emerald-700" : "text-sky-700"}`}
              >
                {verificationProgress}% ({sibatCheckedCount}/{headCount})
              </span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  batch.review_status === "APPROVED" ? "bg-emerald-600" : "bg-sky-600"
                }`}
                style={{ width: `${verificationProgress}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5 text-xs font-semibold text-slate-700">
            <div className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-center">
              <span className="block text-slate-500 text-[9px] uppercase">Animals in Herd</span>
              <span className="text-slate-950 font-bold text-xs">{headCount} Heads</span>
            </div>
            <div className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-center">
              <span className="block text-slate-500 text-[9px] uppercase">Avg Weight</span>
              <span className="text-slate-950 font-bold text-xs">
                {avgWeight ? `${avgWeight} kg` : "—"}
              </span>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-2 flex items-center justify-between gap-2">
          <span className="text-[10px] font-medium text-slate-500">
            {photos.length > 0 ? `${photos.length} photo(s)` : "Preset avatar"}
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onViewQr();
              }}
              className="size-7 p-0 rounded-lg border-slate-200 text-emerald-700 hover:border-emerald-300 hover:bg-emerald-50"
              title="View Batch QR Clearance Pass"
            >
              <QrCode className="size-3.5" />
            </Button>
            <Button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect();
              }}
              className="h-7 px-2.5 rounded-lg text-xs font-bold bg-[#1E4D2B] hover:bg-emerald-800 text-white shadow-2xs flex items-center gap-1"
            >
              <Eye className="size-3" />
              <span>Inspect</span>
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
