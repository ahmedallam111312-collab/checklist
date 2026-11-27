"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { ListItem } from "@/types/database";
import { AR_STRINGS } from "@/messages/ar";

type ItemCategory = "error" | "complication" | "prevention";

interface ParsedClinicalItem {
  id: string;
  category: ItemCategory;
  sublabel?: string;
  title: string;
  detail?: string;
}

const PREFIX_RULES: Array<{
  pattern: RegExp;
  category: ItemCategory;
  sublabel?: string;
}> = [
  { pattern: /^Common Errors?\s*:\s*/i, category: "error" },
  { pattern: /^Common Mistakes?\s*:\s*/i, category: "error" },
  { pattern: /^Local Complications?\s*:\s*/i, category: "complication", sublabel: "Local" },
  { pattern: /^Systemic Complications?\s*:\s*/i, category: "complication", sublabel: "Systemic" },
  { pattern: /^Complications?\s*[—–-]\s*/i, category: "complication" },
  { pattern: /^Complications?\s*:\s*/i, category: "complication" },
  { pattern: /^Prevention\s*:\s*/i, category: "prevention" },
];

function capitalizeFirst(str: string): string {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function splitTitleAndDetail(body: string): { title: string; detail?: string } {
  const dashIdx = body.indexOf(" — ");
  if (dashIdx > 0 && dashIdx < 110) {
    const title = body.slice(0, dashIdx).trim();
    const detail = capitalizeFirst(body.slice(dashIdx + 3).trim());
    return detail ? { title, detail } : { title };
  }

  const colonIdx = body.indexOf(": ");
  if (colonIdx > 0 && colonIdx <= 60) {
    const title = body.slice(0, colonIdx).trim();
    const detail = capitalizeFirst(body.slice(colonIdx + 2).trim());
    return detail ? { title, detail } : { title };
  }

  return { title: body };
}

export function parseClinicalErrorItem(item: ListItem): ParsedClinicalItem {
  let raw = item.text.trim();
  let category: ItemCategory = "error";
  let sublabel: string | undefined;

  for (const rule of PREFIX_RULES) {
    if (rule.pattern.test(raw)) {
      category = rule.category;
      sublabel = rule.sublabel;
      raw = raw.replace(rule.pattern, "").trim();
      break;
    }
  }

  const { title, detail } = splitTitleAndDetail(raw);
  return {
    id: item.id,
    category,
    sublabel,
    title,
    detail,
  };
}

interface CommonErrorsListProps {
  items: ListItem[];
}

const CATEGORY_META: Record<
  ItemCategory,
  {
    heading: string;
    pillLabel: string;
    icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
    accentBorder: string;
    hoverBg: string;
    badgeClasses: string;
    iconColor: string;
  }
> = {
  error: {
    heading: "Common Procedural Errors",
    pillLabel: "Errors",
    icon: XCircle,
    accentBorder: "border-critical/20 border-s-critical",
    hoverBg: "hover:bg-critical-surface/25",
    badgeClasses: "border-critical/20 bg-critical-surface text-critical",
    iconColor: "text-critical",
  },
  complication: {
    heading: "Possible Complications",
    pillLabel: "Complications",
    icon: AlertTriangle,
    accentBorder: "border-warning/25 border-s-warning",
    hoverBg: "hover:bg-warning-surface/40",
    badgeClasses: "border-warning/25 bg-warning-surface text-warning",
    iconColor: "text-warning",
  },
  prevention: {
    heading: "Complication Prevention",
    pillLabel: "Prevention",
    icon: ShieldCheck,
    accentBorder: "border-success/25 border-s-success",
    hoverBg: "hover:bg-success-surface/35",
    badgeClasses: "border-success/25 bg-success-surface text-success",
    iconColor: "text-success",
  },
};

export function CommonErrorsList({ items }: CommonErrorsListProps) {
  const [activeFilter, setActiveFilter] = useState<"all" | ItemCategory>("all");

  const parsed = useMemo(
    () => items.map(parseClinicalErrorItem),
    [items]
  );

  const grouped = useMemo(() => {
    const groups: Record<ItemCategory, ParsedClinicalItem[]> = {
      error: [],
      complication: [],
      prevention: [],
    };
    for (const item of parsed) {
      groups[item.category].push(item);
    }
    return groups;
  }, [parsed]);

  if (items.length === 0) {
    return (
      <p
        className="py-6 text-center text-base text-text-muted"
        dir="ltr"
        lang="en"
      >
        {AR_STRINGS.sectionEmpty}
      </p>
    );
  }

  const nonEmptyCategories = (["error", "complication", "prevention"] as ItemCategory[]).filter(
    (cat) => grouped[cat].length > 0
  );

  const visibleCategories =
    activeFilter === "all"
      ? nonEmptyCategories
      : nonEmptyCategories.filter((cat) => cat === activeFilter);

  return (
    <div dir="ltr" lang="en" className="space-y-5 text-start">
      {/* Header Summary & Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-subtle bg-light-1/80 p-3.5 sm:p-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-critical/20 bg-critical-surface text-critical">
            <ShieldAlert className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-bold text-navy">
              Clinical Risk &amp; Error Prevention Guide
            </p>
            <p className="text-xs text-text-secondary">
              {items.length} key safety{" "}
              {items.length === 1 ? "point" : "points"} to prevent harm
            </p>
          </div>
        </div>

        {nonEmptyCategories.length > 1 && (
          <div
            role="tablist"
            aria-label="Filter errors and complications"
            className="flex flex-wrap items-center gap-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeFilter === "all"}
              onClick={() => setActiveFilter("all")}
              className={`min-h-[38px] rounded-pill px-3 py-1 text-xs font-bold transition-colors ${
                activeFilter === "all"
                  ? "bg-navy text-white shadow-xs"
                  : "border border-border-subtle bg-white text-text-secondary hover:border-rose-dark hover:text-navy"
              }`}
            >
              All ({items.length})
            </button>

            {nonEmptyCategories.map((cat) => {
              const meta = CATEGORY_META[cat];
              const isSelected = activeFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveFilter(cat)}
                  className={`min-h-[38px] rounded-pill px-3 py-1 text-xs font-bold transition-colors ${
                    isSelected
                      ? "bg-navy text-white shadow-xs"
                      : "border border-border-subtle bg-white text-text-secondary hover:border-rose-dark hover:text-navy"
                  }`}
                >
                  {meta.pillLabel} ({grouped[cat].length})
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Grouped Clinical Cards */}
      <div className="space-y-6">
        {visibleCategories.map((category) => {
          const meta = CATEGORY_META[category];
          const Icon = meta.icon;
          const groupItems = grouped[category];

          return (
            <div key={category} className="space-y-3">
              {/* Group Heading */}
              <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-2">
                <div className="flex items-center gap-2">
                  <Icon
                    className={`h-4.5 w-4.5 shrink-0 ${meta.iconColor}`}
                    aria-hidden={true}
                  />
                  <h4 className="text-sm font-bold tracking-wide text-navy sm:text-base">
                    {meta.heading}
                  </h4>
                </div>
                <span
                  className={`rounded-pill border px-2.5 py-0.5 font-mono text-[11px] font-bold ${meta.badgeClasses}`}
                >
                  {groupItems.length}
                </span>
              </div>

              {/* Cards Grid */}
              <div
                className={`grid gap-3 ${
                  groupItems.length === 1
                    ? "grid-cols-1"
                    : "grid-cols-1 md:grid-cols-2"
                }`}
              >
                {groupItems.map((item, idx) => (
                  <div
                    key={item.id}
                    className={`flex items-start gap-3 rounded-xl border border-s-4 bg-white p-4 shadow-xs transition-colors ${meta.accentBorder} ${meta.hoverBg}`}
                  >
                    <span
                      className={`mt-0.5 inline-flex h-6 min-w-[26px] shrink-0 items-center justify-center rounded-md border px-1.5 font-mono text-[11px] font-bold tabular-nums ${meta.badgeClasses}`}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p
                          className={`font-latin text-sm leading-snug text-navy sm:text-[15px] ${
                            item.detail ? "font-bold" : "font-medium"
                          }`}
                        >
                          {item.title}
                        </p>
                        {item.sublabel && (
                          <span
                            className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${meta.badgeClasses}`}
                          >
                            {item.sublabel}
                          </span>
                        )}
                      </div>

                      {item.detail && (
                        <p className="font-latin text-xs leading-relaxed text-text-secondary sm:text-sm">
                          {item.detail}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
