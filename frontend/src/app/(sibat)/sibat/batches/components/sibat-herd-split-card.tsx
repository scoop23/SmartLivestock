"use client";

import { getDefaultAvatarForSpecies } from "@/app/(farmer)/livestock-inventory/livestock-inventory";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  AlertTriangle,
  Archive,
  ArrowRight,
  Building2,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Cpu,
  MapPin,
  ShieldCheck,
  Trash2,
  User,
} from "lucide-react";
import Image from "next/image";
import React, { useMemo, useState } from "react";
import type { BatchItem } from "../types";

export function SibatHerdSplitCard({
  batch,
  isSelected,
  onSelect,
  getStatusBadge,
  isCbat = false,
  onArchive,
  onDelete,
}: {
  batch: BatchItem;
  isSelected: boolean;
  onSelect: () => void;
  getStatusBadge: (status?: string) => React.ReactNode;
  isCbat?: boolean;
  onArchive?: (batch: BatchItem) => void;
  onDelete?: (batch: BatchItem) => void;
}) {
  const photos = useMemo(() => {
    const list =
      batch.photos && batch.photos.length > 0
        ? batch.photos
        : batch.photo_url
          ? [batch.photo_url]
          : [];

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
  }, [batch.photos, batch.photo_url]);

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
      className={`group cursor-pointer overflow-hidden rounded-2xl border transition-all duration-300 flex flex-col sm:flex-row justify-between relative ${
        isSelected
          ? "border-emerald-500 bg-gradient-to-br from-emerald-50/70 via-white to-emerald-50/40 ring-2 ring-emerald-500/50 shadow-holo-glow-emerald"
          : "border-slate-200/90 bg-white/95 hover:border-emerald-500/60 hover:shadow-holo-glow-emerald backdrop-blur-md"
      }`}
    >
      {/* Decorative ambient blur orb */}
      <div className="pointer-events-none absolute -right-12 -top-12 size-36 rounded-full bg-emerald-500/5 blur-2xl group-hover:bg-emerald-500/10 transition-colors" />

      {/* ── LEFT HERO OPTICAL SCANNER ── */}
      <div className="relative aspect-[21/9] sm:aspect-auto sm:w-52 md:w-56 lg:w-64 sm:self-stretch min-h-[170px] sm:min-h-full shrink-0 overflow-hidden bg-gradient-to-br from-slate-950 via-teal-950 to-slate-900">
        {/* HUD Corner Reticles */}
        <div className="pointer-events-none absolute inset-2 z-20">
          <span className="absolute top-0 left-0 size-2.5 border-t-2 border-l-2 border-emerald-400" />
          <span className="absolute top-0 right-0 size-2.5 border-t-2 border-r-2 border-emerald-400" />
          <span className="absolute bottom-0 left-0 size-2.5 border-b-2 border-l-2 border-emerald-400" />
          <span className="absolute bottom-0 right-0 size-2.5 border-b-2 border-r-2 border-emerald-400" />
        </div>

        {currentPhoto ? (
          <Image
            src={currentPhoto}
            alt={batch.batch_name || `${batch.livestock_type_name} herd`}
            fill
            unoptimized
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-950 via-teal-950 to-emerald-950 p-4 text-white">
            <span className="text-4xl drop-shadow-md">{avatar.emoji}</span>
            <span className="mt-1.5 text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-300">
              {batch.livestock_type_name}
            </span>
          </div>
        )}

        {/* Ambient Dark Gradient on bottom/sides */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/15" />

        {/* Top Badges */}
        <div className="absolute left-2.5 right-2.5 top-2.5 flex items-center justify-between gap-1.5 z-20">
          <Badge className="rounded-full border border-emerald-500/40 bg-black/75 px-2.5 py-0.5 text-[9px] font-mono font-bold uppercase tracking-wider text-emerald-300 backdrop-blur-md">
            <span className="size-1.5 rounded-full bg-emerald-400 inline-block mr-1 animate-pulse" />
            {batch.livestock_type_name}
          </Badge>

          {isSelected && (
            <Badge className="bg-emerald-600 text-white font-mono font-bold text-[9px] gap-1 px-2 py-0.5 shadow-xs border border-emerald-400">
              <Check className="size-2.5 stroke-[3]" /> LOCKED
            </Badge>
          )}
        </div>

        {/* Multiple Pictures Controls */}
        {photos.length > 1 && (
          <div className="absolute inset-y-0 left-1.5 right-1.5 flex items-center justify-between z-30 pointer-events-none">
            <button
              type="button"
              aria-label="Previous herd picture"
              onClick={handlePrevPhoto}
              className="pointer-events-auto flex size-7 items-center justify-center rounded-lg bg-black/70 text-emerald-300 border border-emerald-500/30 backdrop-blur-md transition-all hover:bg-black/90 hover:scale-110 shadow-xs cursor-pointer"
            >
              <ChevronLeft className="size-4 stroke-[2.5]" />
            </button>
            <button
              type="button"
              aria-label="Next herd picture"
              onClick={handleNextPhoto}
              className="pointer-events-auto flex size-7 items-center justify-center rounded-lg bg-black/70 text-emerald-300 border border-emerald-500/30 backdrop-blur-md transition-all hover:bg-black/90 hover:scale-110 shadow-xs cursor-pointer"
            >
              <ChevronRight className="size-4 stroke-[2.5]" />
            </button>
          </div>
        )}

        {/* Bottom Hero Overlay */}
        <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-white z-20">
          {photos.length > 0 ? (
            <div className="flex items-center gap-1 rounded-md bg-black/80 border border-emerald-500/40 px-2 py-0.5 text-[9px] font-mono font-semibold text-emerald-300 backdrop-blur-md">
              <Camera className="size-3 text-emerald-400" />
              <span>
                FRAME {(photoIndex % photos.length) + 1}/{photos.length}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-[9px] font-mono text-emerald-400">
              <span>DEFAULT ICON</span>
            </div>
          )}

          <span className="sm:hidden rounded-md bg-black/85 border border-emerald-500/40 px-2 py-0.5 font-mono text-[9px] font-bold text-emerald-300 shadow-2xs">
            {batch.batch_code}
          </span>
        </div>
      </div>

      {/* ── RIGHT TELEMETRY CONTENT SECTION ── */}
      <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-4 space-y-2.5 min-w-0">
        <div className="space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-emerald-800 transition-colors line-clamp-1">
                  {batch.batch_name || `${batch.livestock_type_name} Herd`}
                </h3>
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-800 border border-emerald-500/30 shrink-0">
                  <Cpu className="size-3 text-emerald-600" />
                  {batch.batch_code}
                </span>
              </div>
            </div>

            <div className="shrink-0">{getStatusBadge(batch.review_status)}</div>
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 font-mono">
            <span className="inline-flex items-center gap-1 font-bold text-slate-800">
              <User className="size-3.5 shrink-0 text-emerald-600" />
              <span>{batch.farmer_name}</span>
            </span>
            <span className="text-slate-300">•</span>
            <span className="inline-flex items-center gap-1 text-slate-600">
              <MapPin className="size-3.5 shrink-0 text-teal-600" />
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

          {/* Inspection Progress Gauge */}
          <div className="rounded-xl border border-emerald-500/20 bg-slate-50/80 p-2.5 relative overflow-hidden">
            <div className="flex items-center justify-between text-[11px] font-medium text-slate-800">
              <span className="flex items-center gap-1.5 text-emerald-800 font-bold">
                <ShieldCheck className="size-3.5 text-emerald-600" />
                <span>INSPECTION PROGRESS</span>
              </span>
              <span
                className={`font-mono font-bold ${batch.review_status === "APPROVED" ? "text-emerald-700" : "text-sky-700"}`}
              >
                {verificationProgress}% Inspected ({sibatCheckedCount}/{headCount} heads)
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 relative">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  batch.review_status === "APPROVED" ? "bg-emerald-600" : "bg-emerald-500"
                }`}
                style={{ width: `${verificationProgress}%` }}
              />
            </div>
            <div className="mt-1.5 flex justify-between text-[10px] text-slate-500 font-medium">
              <span>
                {batch.approved_animals ?? 0} approved · {batch.pending_animals ?? 0} pending check
              </span>
              {batch.target_weight && (
                <span className="text-emerald-700 font-bold">Target: {batch.target_weight} kg</span>
              )}
            </div>
          </div>

          {/* Metric Chips */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl border border-slate-200/80 bg-white p-2 text-center shadow-2xs">
              <span className="block text-slate-400 text-[9px] uppercase tracking-wider font-bold">
                TOTAL HEADS
              </span>
              <span className="text-slate-900 font-black text-xs block mt-0.5 font-mono">
                {headCount} {headCount === 1 ? "HEAD" : "HEADS"}
              </span>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white p-2 text-center shadow-2xs">
              <span className="block text-slate-400 text-[9px] uppercase tracking-wider font-bold">
                AVERAGE WEIGHT
              </span>
              <span className="text-slate-900 font-black text-xs block mt-0.5 font-mono">
                {avgWeight ? `${avgWeight} kg` : "UNWEIGHED"}
              </span>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-2.5 flex items-center justify-between gap-2">
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
            {photos.length > 0 ? `${photos.length} photos` : "Standard profile"}
          </span>

          <Button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            className={`h-8.5 px-3.5 rounded-xl text-xs font-bold shadow-2xs flex items-center gap-1.5 transition-all cursor-pointer ${
              isSelected
                ? "bg-emerald-700 text-white hover:bg-emerald-800"
                : "bg-white text-emerald-800 border border-emerald-200 hover:bg-emerald-50 hover:border-emerald-300"
            }`}
          >
            <span>{isCbat ? "VIEW HERD" : "VIEW BATCH"}</span>
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Button>
        </div>
      </div>

      {/* ── CBAT EMPTY HERD OVERLAY ── */}
      {isCbat && headCount === 0 && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute inset-0 z-30 flex flex-col items-center justify-center rounded-2xl bg-slate-950/85 backdrop-blur-xs p-4 text-center border-2 border-dashed border-amber-400/60 shadow-xl"
        >
          <div className="flex size-11 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300 border border-amber-400/30 mb-2 shadow-xs">
            <AlertTriangle className="size-5" />
          </div>
          <span className="text-sm font-black font-mono uppercase tracking-widest text-amber-300">
            HERD EMPTY
          </span>
          <p className="mt-1 text-xs text-slate-300 max-w-[240px] leading-relaxed">
            This herd currently has 0 registered animals. You can archive or delete this record.
          </p>
          <div className="mt-3.5 flex items-center gap-2 flex-wrap justify-center">
            {onArchive && (
              <Button
                type="button"
                size="sm"
                onClick={() => onArchive(batch)}
                className="h-8 px-3.5 rounded-xl bg-amber-500/25 hover:bg-amber-500/40 text-amber-200 border border-amber-400/40 text-xs font-bold gap-1.5 cursor-pointer shadow-xs transition-colors"
              >
                <Archive className="size-3.5" />
                <span>Archive</span>
              </Button>
            )}
            {onDelete && (
              <Button
                type="button"
                size="sm"
                onClick={() => onDelete(batch)}
                className="h-8 px-3.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold gap-1.5 cursor-pointer shadow-xs transition-colors"
              >
                <Trash2 className="size-3.5" />
                <span>Delete</span>
              </Button>
            )}
          </div>
          <button
            type="button"
            onClick={onSelect}
            className="mt-2.5 text-[11px] font-mono text-slate-400 hover:text-white underline cursor-pointer"
          >
            View Details
          </button>
        </div>
      )}
    </Card>
  );
}
