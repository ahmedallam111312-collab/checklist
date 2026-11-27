"use client";

import React, { useState } from "react";
import { Flag, ShieldAlert } from "lucide-react";
import { ChecklistStep } from "@/types/database";
import { AR_STRINGS } from "@/messages/ar";

interface CriticalStepsListProps {
  steps: ChecklistStep[];
}

function CriticalStepCard({
  step,
  index,
}: {
  step: ChecklistStep;
  index: number;
}) {
  const [isArabicExpanded, setIsArabicExpanded] = useState(false);
  const hasArabicText = Boolean(step.text_ar && step.text_ar.trim().length > 0);
  const arabicPanelId = `critical-step-ar-${step.id}`;

  return (
    <div
      dir="ltr"
      lang="en"
      className="border-s-4 border-s-critical bg-white p-4 text-start transition-colors hover:bg-critical-surface/20 sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <span className="mt-0.5 inline-flex h-7 min-w-[28px] shrink-0 items-center justify-center rounded-lg bg-critical px-2 font-latin text-xs font-bold tabular-nums text-white shadow-xs">
            {String(index + 1).padStart(2, "0")}
          </span>

          <p className="font-latin text-base font-medium leading-7 text-navy whitespace-pre-line break-words">
            {step.text_en}
          </p>
        </div>

        {hasArabicText && (
          <button
            type="button"
            aria-expanded={isArabicExpanded}
            aria-controls={arabicPanelId}
            onClick={() => setIsArabicExpanded(!isArabicExpanded)}
            className={`inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border px-3.5 text-xs font-bold font-arabic transition-all active:scale-95 ${
              isArabicExpanded
                ? "border-navy bg-navy text-white shadow-sm"
                : "border-border bg-light-1 text-rose-dark hover:border-rose-dark hover:bg-page"
            }`}
          >
            {AR_STRINGS.arabicToggle}
          </button>
        )}
      </div>

      {hasArabicText && isArabicExpanded && (
        <div
          id={arabicPanelId}
          dir="rtl"
          lang="ar"
          className="mt-3 rounded-xl border border-border-subtle bg-light-1 p-4 text-start text-base leading-[1.75] text-navy shadow-xs"
        >
          <p className="whitespace-pre-line">{step.text_ar}</p>
        </div>
      )}
    </div>
  );
}

export function CriticalStepsList({ steps }: CriticalStepsListProps) {
  const criticalSteps = steps.filter((step) => step.is_critical);

  if (criticalSteps.length === 0) {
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

  let currentPhase: string | null = null;

  return (
    <div dir="ltr" lang="en" className="space-y-4 text-start">
      {/* Critical Safety Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-critical/25 bg-critical-surface p-4">
        <div className="flex items-start gap-2.5 min-w-0 flex-1">
          <ShieldAlert
            className="mt-0.5 h-5 w-5 shrink-0 text-critical"
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-bold text-navy">
              Sentinel Clinical Safety Steps
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-text-secondary">
              These critical steps must be performed accurately without omission to ensure patient safety.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-pill bg-critical px-3 py-1 text-xs font-bold text-white shadow-xs shrink-0">
          <Flag className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {criticalSteps.length}{" "}
            {criticalSteps.length === 1 ? "Critical Step" : "Critical Steps"}
          </span>
        </span>
      </div>

      {/* Individual Critical Text Points */}
      <div className="divide-y divide-border-subtle overflow-hidden rounded-xl border border-border-subtle bg-white">
        {criticalSteps.map((step, idx) => {
          const showPhase = step.phase && step.phase !== currentPhase;
          if (step.phase) {
            currentPhase = step.phase;
          }

          return (
            <React.Fragment key={step.id}>
              {showPhase && (
                <h4
                  dir="ltr"
                  lang="en"
                  className="eyebrow-latin border-b border-border-subtle bg-light-1 px-4 py-2.5 text-start text-xs font-bold text-rose-dark"
                >
                  {step.phase}
                </h4>
              )}
              <CriticalStepCard step={step} index={idx} />
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
