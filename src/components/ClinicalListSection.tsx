"use client";

import React, { useMemo, useState } from "react";
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Info,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  XCircle,
} from "lucide-react";
import { ListItem, ListKind } from "@/types/database";
import { AR_STRINGS } from "@/messages/ar";

type ToneKey = "navy" | "rose" | "critical" | "warning" | "success";

interface ToneStyles {
  accentBorder: string;
  hoverBg: string;
  badgeClasses: string;
  iconColor: string;
}

const TONE_MAP: Record<ToneKey, ToneStyles> = {
  navy: {
    accentBorder: "border-navy/20 border-s-navy",
    hoverBg: "hover:bg-light-1/70",
    badgeClasses: "border-navy/20 bg-light-1 text-navy",
    iconColor: "text-navy",
  },
  rose: {
    accentBorder: "border-rose/30 border-s-rose-dark",
    hoverBg: "hover:bg-light-1/70",
    badgeClasses: "border-rose/30 bg-light-1 text-rose-dark",
    iconColor: "text-rose-dark",
  },
  critical: {
    accentBorder: "border-critical/20 border-s-critical",
    hoverBg: "hover:bg-critical-surface/25",
    badgeClasses: "border-critical/20 bg-critical-surface text-critical",
    iconColor: "text-critical",
  },
  warning: {
    accentBorder: "border-warning/25 border-s-warning",
    hoverBg: "hover:bg-warning-surface/40",
    badgeClasses: "border-warning/25 bg-warning-surface text-warning",
    iconColor: "text-warning",
  },
  success: {
    accentBorder: "border-success/25 border-s-success",
    hoverBg: "hover:bg-success-surface/35",
    badgeClasses: "border-success/25 bg-success-surface text-success",
    iconColor: "text-success",
  },
};

interface CategorySpec {
  key: string;
  heading: string;
  pillLabel: string;
  tone: ToneKey;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}

interface ParsedItem {
  id: string;
  categoryKey: string;
  sublabel?: string;
  title: string;
  detail?: string;
}

interface PrefixRule {
  pattern: RegExp;
  categoryKey: string;
  sublabel?: string;
  keepPrefixInTitle?: boolean;
}

interface SectionConfig {
  bannerTitle: string;
  bannerSubtitle: (count: number) => string;
  bannerIcon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  bannerTone: ToneKey;
  filterAriaLabel: string;
  defaultCategoryKey: string;
  categories: CategorySpec[];
  prefixRules: PrefixRule[];
}

const SECTION_CONFIGS: Record<ListKind, SectionConfig> = {
  indication: {
    bannerTitle: "Clinical Indications",
    bannerSubtitle: (n) =>
      `${n} clinical ${n === 1 ? "condition" : "conditions"} where this procedure is indicated`,
    bannerIcon: ClipboardCheck,
    bannerTone: "rose",
    filterAriaLabel: "Filter clinical indications",
    defaultCategoryKey: "indication",
    categories: [
      {
        key: "indication",
        heading: "Indicated Clinical Scenarios",
        pillLabel: "Indications",
        tone: "rose",
        icon: CheckCircle2,
      },
    ],
    prefixRules: [],
  },
  contraindication: {
    bannerTitle: "Contraindications & Safety Precautions",
    bannerSubtitle: (n) =>
      `${n} clinical safety ${n === 1 ? "consideration" : "considerations"} before initiating intervention`,
    bannerIcon: ShieldOff,
    bannerTone: "critical",
    filterAriaLabel: "Filter contraindications and precautions",
    defaultCategoryKey: "absolute",
    categories: [
      {
        key: "absolute",
        heading: "Absolute & Direct Contraindications",
        pillLabel: "Absolute",
        tone: "critical",
        icon: AlertOctagon,
      },
      {
        key: "relative",
        heading: "Relative Contraindications & Precautions",
        pillLabel: "Relative / Precautions",
        tone: "warning",
        icon: AlertTriangle,
      },
      {
        key: "note",
        heading: "Clinical Notes",
        pillLabel: "Clinical Notes",
        tone: "navy",
        icon: Info,
      },
    ],
    prefixRules: [
      { pattern: /^Absolute\s*:\s*/i, categoryKey: "absolute", sublabel: "Absolute" },
      { pattern: /^Relative\s*:\s*/i, categoryKey: "relative", sublabel: "Relative" },
      { pattern: /^Precautions?\s*:\s*/i, categoryKey: "relative", sublabel: "Precaution" },
      {
        pattern: /^No absolute contraindications\s*:\s*/i,
        categoryKey: "note",
        sublabel: "Low Risk",
        keepPrefixInTitle: true,
      },
      { pattern: /^Important Note\s*:\s*/i, categoryKey: "note", sublabel: "Important" },
      { pattern: /^Note\s*:\s*/i, categoryKey: "note", sublabel: "Note" },
    ],
  },
  common_mistake: {
    bannerTitle: "Clinical Risk & Error Prevention Guide",
    bannerSubtitle: (n) =>
      `${n} key safety ${n === 1 ? "point" : "points"} to prevent harm`,
    bannerIcon: ShieldAlert,
    bannerTone: "critical",
    filterAriaLabel: "Filter errors and complications",
    defaultCategoryKey: "error",
    categories: [
      {
        key: "error",
        heading: "Common Procedural Errors",
        pillLabel: "Errors",
        tone: "critical",
        icon: XCircle,
      },
      {
        key: "complication",
        heading: "Possible Complications",
        pillLabel: "Complications",
        tone: "warning",
        icon: AlertTriangle,
      },
      {
        key: "prevention",
        heading: "Complication Prevention",
        pillLabel: "Prevention",
        tone: "success",
        icon: ShieldCheck,
      },
    ],
    prefixRules: [
      { pattern: /^Common Errors?\s*:\s*/i, categoryKey: "error" },
      { pattern: /^Common Mistakes?\s*:\s*/i, categoryKey: "error" },
      { pattern: /^Local Complications?\s*:\s*/i, categoryKey: "complication", sublabel: "Local" },
      { pattern: /^Systemic Complications?\s*:\s*/i, categoryKey: "complication", sublabel: "Systemic" },
      { pattern: /^Complications?\s*[—–-]\s*/i, categoryKey: "complication" },
      { pattern: /^Complications?\s*:\s*/i, categoryKey: "complication" },
      { pattern: /^Prevention\s*:\s*/i, categoryKey: "prevention" },
    ],
  },
};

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

function parseListItem(item: ListItem, config: SectionConfig): ParsedItem {
  let raw = item.text.trim();
  let categoryKey = config.defaultCategoryKey;
  let sublabel: string | undefined;

  for (const rule of config.prefixRules) {
    if (rule.pattern.test(raw)) {
      categoryKey = rule.categoryKey;
      sublabel = rule.sublabel;
      if (!rule.keepPrefixInTitle) {
        raw = raw.replace(rule.pattern, "").trim();
      }
      break;
    }
  }

  const { title, detail } = splitTitleAndDetail(raw);
  return {
    id: item.id,
    categoryKey,
    sublabel,
    title,
    detail,
  };
}

interface ClinicalListSectionProps {
  kind: ListKind;
  items: ListItem[];
}

export function ClinicalListSection({ kind, items }: ClinicalListSectionProps) {
  const config = SECTION_CONFIGS[kind];
  const [activeFilter, setActiveFilter] = useState<string>("all");

  const parsed = useMemo(
    () => items.map((item) => parseListItem(item, config)),
    [items, config]
  );

  const grouped = useMemo(() => {
    const map = new Map<string, ParsedItem[]>();
    for (const cat of config.categories) {
      map.set(cat.key, []);
    }
    for (const entry of parsed) {
      const bucket = map.get(entry.categoryKey);
      if (bucket) {
        bucket.push(entry);
      } else {
        map.get(config.defaultCategoryKey)?.push(entry);
      }
    }
    return map;
  }, [parsed, config]);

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

  const nonEmptyCategories = config.categories.filter(
    (cat) => (grouped.get(cat.key)?.length || 0) > 0
  );

  const visibleCategories =
    activeFilter === "all"
      ? nonEmptyCategories
      : nonEmptyCategories.filter((cat) => cat.key === activeFilter);

  const BannerIcon = config.bannerIcon;
  const bannerTone = TONE_MAP[config.bannerTone];

  return (
    <div dir="ltr" lang="en" className="space-y-5 text-start">
      {/* Header Summary & Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-subtle bg-light-1/80 p-3.5 sm:p-4">
        <div className="flex items-center gap-2.5">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${bannerTone.badgeClasses}`}
          >
            <BannerIcon className="h-4.5 w-4.5" aria-hidden={true} />
          </div>
          <div>
            <p className="text-sm font-bold text-navy">{config.bannerTitle}</p>
            <p className="text-xs text-text-secondary">
              {config.bannerSubtitle(items.length)}
            </p>
          </div>
        </div>

        {nonEmptyCategories.length > 1 ? (
          <div
            role="tablist"
            aria-label={config.filterAriaLabel}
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
              const count = grouped.get(cat.key)?.length || 0;
              const isSelected = activeFilter === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveFilter(cat.key)}
                  className={`min-h-[38px] rounded-pill px-3 py-1 text-xs font-bold transition-colors ${
                    isSelected
                      ? "bg-navy text-white shadow-xs"
                      : "border border-border-subtle bg-white text-text-secondary hover:border-rose-dark hover:text-navy"
                  }`}
                >
                  {cat.pillLabel} ({count})
                </button>
              );
            })}
          </div>
        ) : (
          <span
            className={`rounded-pill border px-3 py-1 font-mono text-xs font-bold ${bannerTone.badgeClasses}`}
          >
            {items.length} {items.length === 1 ? "Item" : "Items"}
          </span>
        )}
      </div>

      {/* Grouped Clinical Cards */}
      <div className="space-y-6">
        {visibleCategories.map((cat) => {
          const styles = TONE_MAP[cat.tone];
          const Icon = cat.icon;
          const groupItems = grouped.get(cat.key) || [];

          return (
            <div key={cat.key} className="space-y-3">
              {/* Group Heading */}
              {nonEmptyCategories.length > 1 && (
                <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-2">
                  <div className="flex items-center gap-2">
                    <Icon
                      className={`h-4.5 w-4.5 shrink-0 ${styles.iconColor}`}
                      aria-hidden={true}
                    />
                    <h4 className="text-sm font-bold tracking-wide text-navy sm:text-base">
                      {cat.heading}
                    </h4>
                  </div>
                  <span
                    className={`rounded-pill border px-2.5 py-0.5 font-mono text-[11px] font-bold ${styles.badgeClasses}`}
                  >
                    {groupItems.length}
                  </span>
                </div>
              )}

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
                    className={`flex items-start gap-3 rounded-xl border border-s-4 bg-white p-4 shadow-xs transition-colors ${styles.accentBorder} ${styles.hoverBg}`}
                  >
                    <span
                      className={`mt-0.5 inline-flex h-6 min-w-[26px] shrink-0 items-center justify-center rounded-md border px-1.5 font-mono text-[11px] font-bold tabular-nums ${styles.badgeClasses}`}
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
                            className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${styles.badgeClasses}`}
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
