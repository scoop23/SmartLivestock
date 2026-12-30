"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ImageIcon,
  Scale,
  ShieldCheck,
} from "lucide-react";
import Image from "next/image";
import React, { useState } from "react";
import { getDefaultAvatarForSpecies } from "../../livestock-inventory";

export type BatchActionErrorResponse = {
  error?: string;
  detail?: string;
  livestock?: string[];
  animals?: string[];
  tag_number?: string[];
};

export interface HerdSplitCardBatch {
  species: string;
  batchName: string;
  batchCode: string;
  photos: string[];
  breed?: string | null;
  housingPen?: string | null;
  activeCount: number;
  averageWeightKg: number | null;
  targetWeightKg: number | null;
  reviewStatus?: string;
}

// Regulatory Review Badge (English, balanced size)
export function getReviewStatusBadge(status?: string) {
  if (status === "MIXED") {
    return (
      <Badge
        variant="outline"
        className="min-h-8 border border-slate-300 bg-slate-100 px-2.5 text-xs font-semibold text-slate-800"
      >
        Mixed Status
      </Badge>
    );
  }
  if (status === "NO_ANIMALS") {
    return (
      <Badge
        variant="outline"
        className="min-h-8 border border-slate-300 bg-slate-100 px-2.5 text-xs font-semibold text-slate-700"
      >
        No animals yet
      </Badge>
    );
  }
  if (status === "APPROVED") {
    return (
      <Badge
        variant="outline"
        className="min-h-8 gap-1.5 border border-emerald-400 bg-emerald-50 px-2.5 text-xs font-bold text-emerald-950"
      >
        <ShieldCheck className="size-3.5 text-emerald-700" />
        Approved
      </Badge>
    );
  }
  if (status === "VERIFIED") {
    return (
      <Badge
        variant="outline"
        className="min-h-8 gap-1.5 border border-sky-400 bg-sky-50 px-2.5 text-xs font-bold text-sky-950"
      >
        <CheckCircle2 className="size-3.5 text-sky-700" />
        Field Checked
      </Badge>
    );
  }
  if (status === "SUBJECT_TO_REVISION") {
    return (
      <Badge
        variant="outline"
        className="min-h-8 gap-1.5 border border-amber-400 bg-amber-50 px-2.5 text-xs font-bold text-amber-950"
      >
        <AlertTriangle className="size-3.5 text-amber-700" />
        Revision Needed
      </Badge>
    );
  }
  if (status === "REJECTED") {
    return (
      <Badge
        variant="outline"
        className="min-h-8 gap-1.5 border border-rose-400 bg-rose-50 px-2.5 text-xs font-bold text-rose-950"
      >
        <AlertTriangle className="size-3.5 text-rose-700" />
        Rejected
      </Badge>
    );
  }
  return (
    <Badge
      variant="outline"
      className="min-h-8 gap-1.5 border border-amber-300 bg-amber-50 px-2.5 text-xs font-bold text-amber-950"
    >
      <Clock className="size-3.5 text-amber-700" />
      Under Review
    </Badge>
  );
}

export function HerdSplitCard<T extends HerdSplitCardBatch>({
  batch,
  isSelected,
  isHighlighted,
  onSelect,
}: {
  batch: T;
  isSelected: boolean;
  isHighlighted: boolean;
  onSelect: () => void;
}) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const avatar = getDefaultAvatarForSpecies(batch.species);
  const photos = batch.photos;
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

  const readiness =
    batch.averageWeightKg !== null && batch.targetWeightKg
      ? Math.min(Math.round((batch.averageWeightKg / batch.targetWeightKg) * 100), 100)
      : null;

  return (
    <Card
      onClick={onSelect}
      data-herd-species={batch.species}
      className={`group cursor-pointer overflow-hidden rounded-xl border transition-all duration-200 flex flex-col sm:flex-row justify-between ${
        isHighlighted
          ? "border-emerald-500 bg-emerald-100/70 ring-4 ring-emerald-400/60 shadow-xl shadow-emerald-200/70"
          : isSelected
            ? "border-emerald-600 bg-emerald-50/40 ring-2 ring-emerald-500/30 shadow-md"
            : "border-slate-200 bg-white hover:border-emerald-400 hover:shadow-md"
      }`}
    >
      {/* ── LEFT HERO IMAGE SECTION ── */}
      <div className="relative aspect-[21/9] sm:aspect-auto sm:w-52 md:w-56 lg:w-64 sm:self-stretch min-h-[150px] sm:min-h-full shrink-0 overflow-hidden bg-gradient-to-br from-slate-900 to-slate-800">
        {currentPhoto ? (
          <Image
            src={currentPhoto}
            alt={batch.batchName || "Herd photo"}
            fill
            unoptimized
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-emerald-950 via-teal-900 to-slate-900 p-3 text-white">
            <span className="text-4xl drop-shadow-md">{avatar.emoji}</span>
            <span className="mt-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              {batch.species}
            </span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/10" />

        <div className="absolute left-2.5 right-2.5 top-2.5 flex items-center justify-between gap-1.5 z-10">
          <Badge className="rounded-full border border-white/20 bg-black/60 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
            {batch.species}
          </Badge>

          {isSelected && (
            <Badge className="bg-emerald-700 text-white font-bold text-[10px] gap-1 px-1.5 py-0.5 shadow-xs">
              <Check className="size-2.5 stroke-[3]" /> Selected
            </Badge>
          )}
        </div>

        {photos.length > 1 && (
          <div className="absolute inset-y-0 left-1.5 right-1.5 flex items-center justify-between z-20 pointer-events-none">
            <button
              type="button"
              aria-label="Previous herd picture"
              onClick={handlePrevPhoto}
              className="pointer-events-auto flex size-6.5 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition-all hover:bg-black/90 hover:scale-110 shadow-xs"
            >
              <ChevronLeft className="size-3.5 stroke-[2.5]" />
            </button>
            <button
              type="button"
              aria-label="Next herd picture"
              onClick={handleNextPhoto}
              className="pointer-events-auto flex size-6.5 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition-all hover:bg-black/90 hover:scale-110 shadow-xs"
            >
              <ChevronRight className="size-3.5 stroke-[2.5]" />
            </button>
          </div>
        )}

        <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-white z-10">
          {photos.length > 0 ? (
            <div className="flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold backdrop-blur-md">
              <Camera className="size-3 text-emerald-400" />
              <span>
                {(photoIndex % photos.length) + 1} of {photos.length}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-[10px] font-medium text-emerald-300">
              <ImageIcon className="size-3" />
              <span>Preset avatar</span>
            </div>
          )}

          <span className="sm:hidden rounded-md bg-white/90 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-900 shadow-2xs">
            {batch.batchCode}
          </span>
        </div>
      </div>

      {/* ── RIGHT CONTENT SECTION ── */}
      <div className="flex flex-1 flex-col justify-between p-3 sm:p-3.5 space-y-2 min-w-0">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="text-sm sm:text-base font-bold text-slate-950 group-hover:text-emerald-800 transition-colors line-clamp-1">
                  {batch.batchName || "Unnamed Herd"}
                </h3>
                <span className="inline-block rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-700 border border-slate-200 shrink-0">
                  {batch.batchCode}
                </span>
              </div>
            </div>

            <div className="shrink-0">{getReviewStatusBadge(batch.reviewStatus)}</div>
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600">
            <span className="font-medium text-slate-700">
              {batch.breed || "Breed not recorded"}
            </span>
            {batch.housingPen && (
              <>
                <span className="text-slate-300">•</span>
                <span className="text-slate-500 font-medium">
                  {batch.housingPen.toLowerCase().startsWith("pen")
                    ? batch.housingPen
                    : `Pen ${batch.housingPen}`}
                </span>
              </>
            )}
          </div>

          {readiness !== null ? (
            <div className="rounded-lg border border-emerald-200/80 bg-emerald-50/50 p-2">
              <div className="flex items-center justify-between text-[11px] font-semibold text-emerald-950">
                <span>Target Weight Progress</span>
                <span className="font-bold">{readiness}%</span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-emerald-200/60">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                  style={{ width: `${readiness}%` }}
                />
              </div>
              <div className="mt-1 flex justify-between text-[10px] font-medium text-emerald-800">
                <span>Avg: {batch.averageWeightKg || 0} kg</span>
                <span>Target: {batch.targetWeightKg} kg</span>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-lg border border-slate-100 bg-slate-50/80 px-2.5 py-1.5 text-[11px] text-slate-500 font-medium">
              <Scale className="size-3.5 text-slate-400 shrink-0" />
              <span>Target weight not configured</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-1.5 text-xs font-semibold text-slate-700">
            <div className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-center">
              <span className="block text-slate-500 text-[10px] uppercase">Animals in Herd</span>
              <span className="text-slate-950 font-bold text-xs">
                {batch.activeCount} {batch.activeCount === 1 ? "Head" : "Heads"}
              </span>
            </div>
            <div className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-center">
              <span className="block text-slate-500 text-[10px] uppercase">Avg Weight</span>
              <span className="text-slate-950 font-bold text-xs">
                {batch.averageWeightKg ? `${batch.averageWeightKg} kg` : "—"}
              </span>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-2 flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-slate-500">
            {batch.photos.length > 1
              ? `${batch.photos.length} photos`
              : batch.photos.length === 1
                ? "1 photo"
                : "Default avatar"}
          </span>

          <Button
            type="button"
            className={`h-8 px-3 rounded-lg text-xs font-bold shadow-2xs flex items-center gap-1.5 transition-all ${
              isSelected
                ? "bg-emerald-700 text-white hover:bg-emerald-800"
                : "bg-slate-900 text-white hover:bg-emerald-700"
            }`}
          >
            <span>View Herd Details</span>
            <ArrowRight className="size-3.5" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
