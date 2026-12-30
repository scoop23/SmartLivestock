"use client";

import { getDefaultAvatarForSpecies } from "@/app/(farmer)/livestock-inventory/livestock-inventory";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Camera, ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import Image from "next/image";
import React, { useEffect, useMemo, useState } from "react";
import type { BatchItem } from "../types";

export function HerdPhoto({ batch, compact = false }: { batch: BatchItem; compact?: boolean }) {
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
  const safeIndex =
    photos.length > 0 ? ((photoIndex % photos.length) + photos.length) % photos.length : 0;
  const currentPhoto = photos.length ? photos[safeIndex] : null;

  return (
    <div
      className={`relative isolate overflow-hidden bg-gradient-to-br from-slate-950 via-teal-950 to-emerald-950 ${compact ? "h-14 w-20 shrink-0 rounded-xl border border-emerald-500/30" : "aspect-[16/7] w-full rounded-2xl border border-emerald-500/25 shadow-sm"}`}
    >
      {/* High-Tech HUD Corner Reticles */}
      <div className="pointer-events-none absolute inset-1.5 z-20">
        <span className="absolute top-0 left-0 size-2 border-t border-l border-emerald-400" />
        <span className="absolute top-0 right-0 size-2 border-t border-r border-emerald-400" />
        <span className="absolute bottom-0 left-0 size-2 border-b border-l border-emerald-400" />
        <span className="absolute bottom-0 right-0 size-2 border-b border-r border-emerald-400" />
      </div>

      {currentPhoto ? (
        <Image
          src={currentPhoto}
          alt={`${batch.batch_name || batch.livestock_type_name + " herd"} photo`}
          fill
          unoptimized
          sizes={compact ? "80px" : "(max-width: 768px) 100vw, 50vw"}
          className="object-cover"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center text-white">
          <span className={compact ? "text-2xl" : "text-5xl"} aria-hidden="true">
            {avatar.emoji}
          </span>
          {!compact && (
            <span className="mt-1 text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-300">
              {batch.livestock_type_name}
            </span>
          )}
        </div>
      )}

      {/* Cyber HUD Overlay Status */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />

      {photos.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous herd photo"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setPhotoIndex((index) => (index === 0 ? photos.length - 1 : index - 1));
            }}
            className={`absolute left-1.5 top-1/2 z-30 grid -translate-y-1/2 place-items-center rounded-lg bg-black/70 text-emerald-300 border border-emerald-500/30 shadow-xs hover:bg-black/90 ${compact ? "size-6" : "size-8"}`}
          >
            <ArrowLeft className={compact ? "size-3" : "size-4"} />
          </button>
          <button
            type="button"
            aria-label="Next herd photo"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setPhotoIndex((index) => (index + 1) % photos.length);
            }}
            className={`absolute right-1.5 top-1/2 z-30 grid -translate-y-1/2 place-items-center rounded-lg bg-black/70 text-emerald-300 border border-emerald-500/30 shadow-xs hover:bg-black/90 ${compact ? "size-6" : "size-8"}`}
          >
            <ChevronRight className={compact ? "size-3" : "size-4"} />
          </button>
          <span className="absolute bottom-1.5 right-2 z-30 inline-flex items-center gap-1 rounded-md bg-black/80 border border-emerald-500/40 px-1.5 py-0.5 text-[9px] font-mono font-semibold text-emerald-300">
            <Camera className="size-2.5 text-emerald-400" /> {safeIndex + 1}/{photos.length}
          </span>
        </>
      )}
    </div>
  );
}

interface GalleryPhoto {
  url: string;
  label: string;
  sublabel?: string;
}

export function HerdProfileGallery({ batch }: { batch: BatchItem }) {
  const photos = useMemo<GalleryPhoto[]>(() => {
    const list: GalleryPhoto[] = [];
    const seen = new Set<string>();

    const addPhoto = (
      rawUrl: string | undefined | null,
      label: string,
      sublabel?: string,
    ) => {
      if (!rawUrl || typeof rawUrl !== "string") return;
      let norm = rawUrl.trim();
      if (!norm) return;
      try {
        const parsed = new URL(norm, "http://localhost");
        norm = parsed.pathname;
      } catch {
        // use rawUrl
      }
      if (!seen.has(norm)) {
        seen.add(norm);
        list.push({ url: rawUrl, label, sublabel });
      }
    };

    if (batch.photo_url) {
      addPhoto(batch.photo_url, "Main Batch Photo", `${batch.batch_name} (${batch.batch_code})`);
    }

    if (batch.photos && Array.isArray(batch.photos)) {
      batch.photos.forEach((url, i) => {
        addPhoto(url, `Batch Photo 0${i + 1}`, batch.batch_name);
      });
    }

    return list;
  }, [batch.photos, batch.photo_url, batch.batch_name, batch.batch_code]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const currentIndex =
    photos.length > 0 ? ((activeIndex % photos.length) + photos.length) % photos.length : 0;
  const currentPhoto = photos[currentIndex];

  const handlePrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActiveIndex((prev) => (prev === 0 ? photos.length - 1 : prev - 1));
  };

  const handleNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActiveIndex((prev) => (prev + 1) % photos.length);
  };

  useEffect(() => {
    if (!isLightboxOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsLightboxOpen(false);
      } else if (e.key === "ArrowLeft") {
        setActiveIndex((prev) => (prev === 0 ? photos.length - 1 : prev - 1));
      } else if (e.key === "ArrowRight") {
        setActiveIndex((prev) => (prev + 1) % photos.length);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLightboxOpen, photos.length]);

  const avatar = getDefaultAvatarForSpecies(batch.livestock_type_name);

  if (photos.length === 0) {
    return (
      <div className="relative overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-slate-50 p-6 shadow-sm flex flex-col items-center justify-center text-center min-h-[280px] h-full text-slate-800">
        {/* HUD grid */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(16,185,129,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(16,185,129,0.035)_1px,transparent_1px)] bg-[size:24px_24px]" />
        <div className="size-16 rounded-2xl bg-emerald-100 border border-emerald-200 flex items-center justify-center text-3xl mb-3">
          {avatar.emoji}
        </div>
        <h3 className="text-sm font-bold font-mono tracking-wide text-emerald-800 uppercase">
          NO BATCH PHOTOS ADDED
        </h3>
        <p className="text-xs text-slate-600 max-w-xs mt-1.5 font-sans leading-relaxed">
          The farmer has not uploaded photos for this batch or housing pen yet.
        </p>
        <span className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-emerald-200 text-[11px] font-mono text-emerald-800">
          <Camera className="size-3 text-emerald-600" /> NO PHOTOS AVAILABLE
        </span>
      </div>
    );
  }

  return (
    <>
      <div className="relative overflow-hidden rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 shadow-md flex flex-col">
        {/* Gallery Top Bar */}
        <div className="px-4 py-2.5 border-b border-emerald-500/20 flex items-center justify-between gap-2 bg-black/40 backdrop-blur-md">
          <div className="flex items-center gap-2 min-w-0">
            <span className="relative flex size-2">
              <span className="relative inline-flex rounded-full size-2 bg-emerald-500" />
            </span>
            <div className="min-w-0">
              <h3 className="text-xs font-mono font-bold text-emerald-300 leading-tight uppercase tracking-wider truncate">
                BATCH PHOTOS
              </h3>
              <span className="text-[10px] font-mono text-slate-400 truncate block">
                {photos.length} {photos.length === 1 ? "PHOTO" : "PHOTOS"} • {batch.batch_code}
              </span>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setIsLightboxOpen(true)}
            className="h-7 px-2 text-[11px] font-mono font-bold text-emerald-400 hover:text-white hover:bg-emerald-500/20 rounded-lg gap-1 cursor-pointer shrink-0 border border-emerald-500/30"
          >
            <Maximize2 className="size-3.5" /> FULLSCREEN
          </Button>
        </div>

        {/* Optical Viewport with Corner Reticles */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => setIsLightboxOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") setIsLightboxOpen(true);
          }}
          className="relative aspect-[16/10] sm:aspect-[16/9] w-full bg-black overflow-hidden cursor-zoom-in group select-none"
        >
          {/* Cyber HUD Corner Reticles */}
          <div className="pointer-events-none absolute inset-3 z-30">
            <span className="absolute top-0 left-0 size-3 border-t-2 border-l-2 border-emerald-400" />
            <span className="absolute top-0 right-0 size-3 border-t-2 border-r-2 border-emerald-400" />
            <span className="absolute bottom-0 left-0 size-3 border-b-2 border-l-2 border-emerald-400" />
            <span className="absolute bottom-0 right-0 size-3 border-b-2 border-r-2 border-emerald-400" />
          </div>

          {currentPhoto && (
            <Image
              src={currentPhoto.url}
              alt={currentPhoto.label}
              fill
              unoptimized
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          )}

          {/* Top Right Counter & Expand */}
          <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-md bg-black/80 backdrop-blur-md px-2.5 py-1 text-[10px] font-mono font-bold text-emerald-300 border border-emerald-500/40 shadow-xs">
              <Camera className="size-3 text-emerald-400" /> PHOTO {currentIndex + 1} / {photos.length}
            </span>
          </div>

          {/* Bottom Caption Overlay */}
          <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-3.5 pt-7 text-white flex items-end justify-between gap-2 pointer-events-none">
            <div className="min-w-0">
              <span className="inline-block px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider mb-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                BATCH PHOTO
              </span>
              <p className="text-xs sm:text-sm font-bold font-mono truncate text-white drop-shadow-xs">
                {currentPhoto?.label}
              </p>
              {currentPhoto?.sublabel && (
                <p className="text-[11px] text-slate-300 font-mono truncate">
                  {currentPhoto.sublabel}
                </p>
              )}
            </div>
          </div>

          {/* Prev / Next Arrows */}
          {photos.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                onClick={handlePrev}
                className="absolute left-3 top-1/2 -translate-y-1/2 z-30 size-9 rounded-xl bg-black/70 hover:bg-black text-emerald-300 border border-emerald-500/40 flex items-center justify-center backdrop-blur-md transition-all active:scale-95 cursor-pointer shadow-lg"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={handleNext}
                className="absolute right-3 top-1/2 -translate-y-1/2 z-30 size-9 rounded-xl bg-black/70 hover:bg-black text-emerald-300 border border-emerald-500/40 flex items-center justify-center backdrop-blur-md transition-all active:scale-95 cursor-pointer shadow-lg"
              >
                <ChevronRight className="size-5" />
              </button>
            </>
          )}
        </div>

        {/* Thumbnail Strip */}
        {photos.length > 1 && (
          <div className="p-2.5 bg-black/60 border-t border-emerald-500/20 flex items-center gap-2 overflow-x-auto scrollbar-thin">
            {photos.map((item, idx) => {
              const isSelected = idx === currentIndex;
              return (
                <button
                  key={`${item.url}-${idx}`}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIndex(idx);
                  }}
                  className={`relative shrink-0 h-14 w-20 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                    isSelected
                      ? "border-emerald-400 ring-2 ring-emerald-500/50 scale-102 shadow-holo-glow-emerald"
                      : "border-slate-800 opacity-60 hover:opacity-100"
                  }`}
                  aria-label={`Select photo ${idx + 1}: ${item.label}`}
                >
                  <Image
                    src={item.url}
                    alt={item.label}
                    fill
                    unoptimized
                    sizes="80px"
                    className="object-cover"
                  />
                  <span className="absolute bottom-1 right-1 bg-black/85 px-1 py-0.2 rounded text-[8px] font-mono font-bold text-emerald-300 border border-emerald-500/30">
                    0{idx + 1}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Modal with HUD Reticle */}
      {isLightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full-size herd photo view"
          className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-black/95 backdrop-blur-xl p-3 sm:p-6 animate-in fade-in duration-200"
          onClick={() => setIsLightboxOpen(false)}
        >
          {/* Lightbox Header */}
          <div
            className="w-full flex items-center justify-between text-white py-2 px-1 max-w-5xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <span className="text-xs font-mono text-emerald-400 font-bold uppercase tracking-wider">
                PHOTO {currentIndex + 1} OF {photos.length} • {batch.batch_code}
              </span>
              <h4 className="text-sm sm:text-base font-bold font-mono truncate text-white">
                {currentPhoto?.label}
              </h4>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsLightboxOpen(false)}
              className="size-9 rounded-full bg-white/10 hover:bg-emerald-500/20 text-white p-0 flex items-center justify-center cursor-pointer border border-emerald-500/40"
              aria-label="Close fullscreen view"
            >
              <X className="size-5" />
            </Button>
          </div>

          {/* Lightbox Image Container */}
          <div
            className="relative flex-1 w-full max-w-5xl flex items-center justify-center my-auto min-h-0"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Cyber Corner Reticles */}
            <div className="pointer-events-none absolute inset-4 z-20">
              <span className="absolute top-0 left-0 size-4 border-t-2 border-l-2 border-emerald-400" />
              <span className="absolute top-0 right-0 size-4 border-t-2 border-r-2 border-emerald-400" />
              <span className="absolute bottom-0 left-0 size-4 border-b-2 border-l-2 border-emerald-400" />
              <span className="absolute bottom-0 right-0 size-4 border-b-2 border-r-2 border-emerald-400" />
            </div>

            {currentPhoto && (
              <div className="relative h-full w-full max-h-[75vh] flex items-center justify-center">
                <Image
                  src={currentPhoto.url}
                  alt={currentPhoto.label}
                  fill
                  unoptimized
                  sizes="100vw"
                  className="object-contain"
                />
              </div>
            )}

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={handlePrev}
                  className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 size-11 sm:size-12 rounded-2xl bg-black/80 hover:bg-black text-emerald-300 border border-emerald-500/40 flex items-center justify-center backdrop-blur-md transition-transform active:scale-95 cursor-pointer shadow-xl"
                >
                  <ChevronLeft className="size-6" />
                </button>
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={handleNext}
                  className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 size-11 sm:size-12 rounded-2xl bg-black/80 hover:bg-black text-emerald-300 border border-emerald-500/40 flex items-center justify-center backdrop-blur-md transition-transform active:scale-95 cursor-pointer shadow-xl"
                >
                  <ChevronRight className="size-6" />
                </button>
              </>
            )}
          </div>

          {/* Lightbox Footer Caption */}
          <div
            className="w-full text-center py-2 text-xs font-mono text-slate-400 max-w-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {currentPhoto?.sublabel && (
              <p className="truncate text-emerald-300/80">{currentPhoto.sublabel}</p>
            )}
            <p className="text-[10px] text-slate-500 mt-0.5">
              Use Left/Right arrows to step frames, ESC to terminate viewport
            </p>
          </div>
        </div>
      )}
    </>
  );
}
