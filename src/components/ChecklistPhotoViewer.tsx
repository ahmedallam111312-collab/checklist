"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  FileImage,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { ChecklistPhoto } from "@/types/database";
import { getPublicImageUrl } from "@/lib/images/url";
import { AR_STRINGS } from "@/messages/ar";

interface ChecklistPhotoViewerProps {
  photos?: ChecklistPhoto[] | null;
  procedureTitle: string;
}

export function ChecklistPhotoViewer({
  photos,
  procedureTitle,
}: ChecklistPhotoViewerProps) {
  const validPhotos = (Array.isArray(photos) ? photos : []).filter(
    (p) => p && typeof p.path === "string" && p.path.trim().length > 0
  );

  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(1);

  const activePhoto = activeIndex !== null ? validPhotos[activeIndex] : null;

  useEffect(() => {
    if (activeIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveIndex(null);
      } else if (e.key === "ArrowRight" && validPhotos.length > 1) {
        setActiveIndex((prev) =>
          prev === null ? 0 : (prev + 1) % validPhotos.length
        );
        setZoomLevel(1);
      } else if (e.key === "ArrowLeft" && validPhotos.length > 1) {
        setActiveIndex((prev) =>
          prev === null
            ? 0
            : (prev - 1 + validPhotos.length) % validPhotos.length
        );
        setZoomLevel(1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeIndex, validPhotos.length]);

  if (validPhotos.length === 0) {
    return (
      <p
        className="py-6 text-center text-sm text-text-muted"
        dir="ltr"
        lang="en"
      >
        {AR_STRINGS.sectionEmpty}
      </p>
    );
  }

  const openLightbox = (idx: number) => {
    setZoomLevel(1);
    setActiveIndex(idx);
  };

  return (
    <div dir="ltr" lang="en" className="space-y-4 text-start">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-subtle bg-light-1 px-4 py-2.5 text-xs text-text-secondary">
        <div className="flex items-center gap-2 font-semibold text-navy">
          <FileImage className="h-4 w-4 text-rose-dark" aria-hidden="true" />
          <span>
            Complete Procedural Checklist{" "}
            {validPhotos.length > 1 ? `(${validPhotos.length} pages)` : "Sheet"}
          </span>
        </div>
        <span>Tap any sheet to enlarge &amp; zoom</span>
      </div>

      <div className="space-y-5">
        {validPhotos.map((photo, idx) => {
          const resolvedUrl = getPublicImageUrl(photo.path) || photo.path;
          const altText =
            photo.alt?.trim() ||
            `${procedureTitle} — Procedural Checklist${
              validPhotos.length > 1 ? ` (Page ${idx + 1})` : ""
            }`;

          return (
            <figure
              key={photo.id || `${photo.path}-${idx}`}
              className="overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-sm"
            >
              {(validPhotos.length > 1 || photo.caption) && (
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle bg-light-1/70 px-4 py-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-navy">
                    {validPhotos.length > 1 && (
                      <span className="rounded-md bg-navy px-2 py-0.5 font-mono text-[11px] text-white">
                        Page {idx + 1} / {validPhotos.length}
                      </span>
                    )}
                    {photo.caption && (
                      <figcaption className="text-text-secondary font-medium">
                        {photo.caption}
                      </figcaption>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => openLightbox(idx)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-pill border border-border bg-white px-3 py-1 text-xs font-bold text-navy transition-colors hover:border-rose-dark hover:text-rose-dark"
                  >
                    <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Zoom Sheet</span>
                  </button>
                </div>
              )}

              <div className="relative group bg-white">
                <button
                  type="button"
                  onClick={() => openLightbox(idx)}
                  aria-label={`Open full screen view for ${altText}`}
                  className="block w-full cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-dark"
                >
                  <Image
                    src={resolvedUrl}
                    alt={altText}
                    width={1600}
                    height={2200}
                    placeholder={photo.blur_data_url ? "blur" : "empty"}
                    blurDataURL={photo.blur_data_url || undefined}
                    sizes="(max-width: 768px) 100vw, 960px"
                    unoptimized={
                      resolvedUrl.startsWith("blob:") ||
                      resolvedUrl.startsWith("data:")
                    }
                    className="h-auto w-full object-contain bg-white"
                  />
                </button>

                {validPhotos.length === 1 && !photo.caption && (
                  <button
                    type="button"
                    onClick={() => openLightbox(idx)}
                    aria-label="Zoom checklist photo"
                    className="absolute bottom-3 right-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-pill border border-border bg-white/95 px-4 py-2 text-xs font-bold text-navy shadow-md backdrop-blur-xs transition-colors hover:border-rose-dark hover:text-rose-dark"
                  >
                    <Maximize2 className="h-4 w-4 text-rose-dark" aria-hidden="true" />
                    <span>Zoom Sheet</span>
                  </button>
                )}
              </div>
            </figure>
          );
        })}
      </div>

      {/* Accessible Fullscreen Lightbox */}
      {activePhoto && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${procedureTitle} Checklist Fullscreen Viewer`}
          className="fixed inset-0 z-50 flex h-[100dvh] w-screen flex-col bg-navy/95 text-white backdrop-blur-sm"
        >
          {/* Top Controls Bar */}
          <div className="flex items-center justify-between gap-3 border-b border-white/15 bg-navy/90 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3 min-w-0">
              <span className="truncate text-sm font-bold text-white">
                {procedureTitle}
              </span>
              {validPhotos.length > 1 && (
                <span className="shrink-0 rounded-pill bg-white/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-rose-light">
                  {activeIndex + 1} / {validPhotos.length}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  setZoomLevel((z) => Math.max(1, Number((z - 0.5).toFixed(1))))
                }
                disabled={zoomLevel <= 1}
                aria-label="Zoom out"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-pill border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 disabled:opacity-40"
              >
                <ZoomOut className="h-4 w-4" />
              </button>

              <span className="min-w-[48px] text-center font-mono text-xs font-bold tabular-nums">
                {Math.round(zoomLevel * 100)}%
              </span>

              <button
                type="button"
                onClick={() =>
                  setZoomLevel((z) => Math.min(2.5, Number((z + 0.5).toFixed(1))))
                }
                disabled={zoomLevel >= 2.5}
                aria-label="Zoom in"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-pill border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 disabled:opacity-40"
              >
                <ZoomIn className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Close checklist preview"
                className="ms-1 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-pill border border-rose/40 bg-rose text-navy font-bold transition-colors hover:bg-rose-light"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Scrollable Image Stage */}
          <div className="relative flex-1 overflow-auto p-3 sm:p-6">
            <div
              className="mx-auto flex min-h-full items-center justify-center"
              style={{
                width: zoomLevel > 1 ? `${zoomLevel * 100}%` : "100%",
              }}
            >
              <img
                src={getPublicImageUrl(activePhoto.path) || activePhoto.path}
                alt={
                  activePhoto.alt?.trim() ||
                  `${procedureTitle} — Checklist Page ${activeIndex + 1}`
                }
                className="max-h-none w-full max-w-4xl rounded-xl bg-white object-contain shadow-2xl"
                style={
                  zoomLevel > 1
                    ? { maxWidth: "none", width: "100%" }
                    : undefined
                }
              />
            </div>

            {validPhotos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setZoomLevel(1);
                    setActiveIndex(
                      (activeIndex - 1 + validPhotos.length) %
                        validPhotos.length
                    );
                  }}
                  aria-label="Previous checklist page"
                  className="fixed left-3 top-1/2 -translate-y-1/2 inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-full border border-white/25 bg-navy/85 text-white shadow-lg transition-colors hover:bg-rose hover:text-navy"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZoomLevel(1);
                    setActiveIndex((activeIndex + 1) % validPhotos.length);
                  }}
                  aria-label="Next checklist page"
                  className="fixed right-3 top-1/2 -translate-y-1/2 inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-full border border-white/25 bg-navy/85 text-white shadow-lg transition-colors hover:bg-rose hover:text-navy"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
