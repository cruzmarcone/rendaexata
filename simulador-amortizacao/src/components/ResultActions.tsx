"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import { SimulationInput, SimulationResult } from "@/lib/finance";
import { trackEvent } from "@/lib/analytics";
import { buildMonthlyCsv, buildSimulationSummary } from "@/lib/summary";

interface ResultActionsProps {
  input: SimulationInput;
  result: SimulationResult;
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Continua para o método alternativo
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function downloadFile(content: string, filename: string, mime: string) {
  // BOM garante acentuação correta ao abrir no Excel
  const blob = new Blob(["\uFEFF", content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ResultActions({ input, result }: ResultActionsProps) {
  const [copyState, setCopyState] = useState<"idle" | "ok" | "error">("idle");
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    },
    []
  );

  const handleCopy = async () => {
    const ok = await copyText(buildSimulationSummary(input, result));
    setCopyState(ok ? "ok" : "error");
    trackEvent("simulation_summary_copy", { success: ok });
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setCopyState("idle"), 2500);
  };

  const handleDownload = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    const content = [
      buildSimulationSummary(input, result)
        .split("\n")
        .map((line) => `"${line.replace(/"/g, '""')}"`)
        .join("\r\n"),
      "",
      buildMonthlyCsv(result.seriesMensal),
    ].join("\r\n");
    downloadFile(
      content,
      `simulacao-rendaexata-${stamp}.csv`,
      "text/csv;charset=utf-8"
    );
    trackEvent("simulation_summary_download", { format: "csv" });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
      >
        {copyState === "ok" ? (
          <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
        ) : (
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        {copyState === "ok"
          ? "Resumo copiado!"
          : copyState === "error"
          ? "Não foi possível copiar"
          : "Copiar resumo"}
      </button>
      <button
        type="button"
        onClick={handleDownload}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        Baixar simulação (planilha)
      </button>
      <span className="sr-only" aria-live="polite">
        {copyState === "ok" ? "Resumo copiado para a área de transferência" : ""}
      </span>
    </div>
  );
}
