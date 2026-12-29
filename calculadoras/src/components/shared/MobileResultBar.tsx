"use client";

import React from "react";
import { ArrowDown } from "lucide-react";

interface MobileResultBarProps {
  visible: boolean;
  badge: string;
  headline: string;
  onScrollToResult: () => void;
}

export function MobileResultBar({
  visible,
  badge,
  headline,
  onScrollToResult,
}: MobileResultBarProps) {
  if (!visible) return null;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-[0_-4px_20px_rgba(15,23,42,0.08)] backdrop-blur-md lg:hidden"
      role="status"
      aria-live="polite"
    >
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
            {badge}
          </p>
          <p className="truncate text-sm font-bold text-slate-900 tabular-nums">
            {headline}
          </p>
        </div>
        <button
          type="button"
          onClick={onScrollToResult}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition active:scale-[0.98] hover:bg-slate-800"
        >
          <span>Ver resultado</span>
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
