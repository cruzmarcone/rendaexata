import React from "react";

interface ChartSkeletonProps {
  title?: string;
}

export function ChartSkeleton({ title = "Carregando gráfico..." }: ChartSkeletonProps) {
  return (
    <section
      aria-busy="true"
      aria-label={title}
      className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-sm"
    >
      <div className="mb-4 space-y-2">
        <div className="h-5 w-56 animate-pulse rounded-md bg-slate-200/80" />
        <div className="h-3.5 w-72 animate-pulse rounded-md bg-slate-100" />
      </div>
      <div className="flex h-[320px] w-full items-center justify-center rounded-xl bg-slate-50 sm:h-[360px]">
        <span className="text-xs font-medium text-slate-400">{title}</span>
      </div>
    </section>
  );
}
