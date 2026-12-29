"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  DEFAULT_PRECO_TETO_INPUT,
  PrecoTetoInput,
  simulatePrecoTeto,
} from "@/lib/preco-teto";
import {
  AnalyticsFieldName,
  AnalyticsOptionValue,
  trackEvent,
} from "@/lib/analytics";
import { formatBRL, formatPercent } from "@/lib/formatters";
import { MobileResultBar } from "@/components/shared/MobileResultBar";
import { ChartSkeleton } from "@/components/shared/ChartSkeleton";
import { PrecoTetoForm } from "./PrecoTetoForm";
import { PrecoTetoAssumptionsNotice } from "./PrecoTetoAssumptionsNotice";
import { PrecoTetoVerdictCard } from "./PrecoTetoVerdictCard";
import { PrecoTetoKpiCards } from "./PrecoTetoKpiCards";
import { PrecoTetoTable } from "./PrecoTetoTable";

const PrecoTetoChart = dynamic(
  () => import("./PrecoTetoChart").then((m) => m.PrecoTetoChart),
  { ssr: false, loading: () => <ChartSkeleton /> }
);

export function PrecoTetoClient() {
  const [input, setInput] = useState<PrecoTetoInput>(DEFAULT_PRECO_TETO_INPUT);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [resultVisible, setResultVisible] = useState(false);
  const trackedFieldsRef = useRef<Set<string>>(new Set());
  const resultTrackedRef = useRef(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const result = useMemo(() => simulatePrecoTeto(input), [input]);

  const handleChange = (
    next: PrecoTetoInput,
    fieldName: string,
    optionValue?: string
  ) => {
    setInput(next);
    const typedField = fieldName as AnalyticsFieldName;
    if (!hasInteracted) {
      setHasInteracted(true);
      trackEvent("simulation_start", {
        tool_name: "preco_teto",
        first_field: typedField,
      });
    }

    if (optionValue !== undefined) {
      trackEvent("simulation_field_change", {
        tool_name: "preco_teto",
        field_name: typedField,
        option_value: optionValue as AnalyticsOptionValue,
      });
    } else if (!trackedFieldsRef.current.has(fieldName)) {
      trackedFieldsRef.current.add(fieldName);
      trackEvent("simulation_field_change", {
        tool_name: "preco_teto",
        field_name: typedField,
      });
    }
  };

  useEffect(() => {
    const el = resultRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setResultVisible(entry.isIntersecting),
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hasInteracted || !resultVisible || resultTrackedRef.current) return;
    resultTrackedRef.current = true;
    trackEvent("simulation_result_view", {
      tool_name: "preco_teto",
      tipo_ativo: input.tipoAtivo.toLowerCase() as "acao" | "fii",
      status_bazin: result.statusBazin.toLowerCase() as
        | "com_margem"
        | "acima_do_teto"
        | "indisponivel",
      modo_dividendo: input.modoDividendo.toLowerCase() as "valor" | "dy",
    });
  }, [
    hasInteracted,
    resultVisible,
    input.tipoAtivo,
    input.modoDividendo,
    result.statusBazin,
  ]);

  return (
    <>
      <div
        id="simulador"
        className="grid scroll-mt-6 grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start"
      >
        <div className="lg:col-span-4">
          <PrecoTetoForm value={input} onChange={handleChange} />
        </div>

        <div className="space-y-6 lg:col-span-8">
          <PrecoTetoAssumptionsNotice />
          <div ref={resultRef} className="scroll-mt-4">
            <PrecoTetoVerdictCard input={input} result={result} />
          </div>
          <PrecoTetoKpiCards input={input} result={result} />
          <PrecoTetoChart input={input} result={result} />
          <PrecoTetoTable input={input} result={result} />
        </div>
      </div>

      <MobileResultBar
        visible={!resultVisible}
        badge={
          result.statusBazin === "COM_MARGEM"
            ? "Com margem (Bazin)"
            : result.statusBazin === "ACIMA_DO_TETO"
            ? "Acima do teto Bazin"
            : "Preço Teto Bazin"
        }
        headline={
          result.precoTetoBazin !== null
            ? `${formatBRL(result.precoTetoBazin)} (${(result.margemSegurancaBazin ?? 0) >= 0 ? "+" : ""}${formatPercent(result.margemSegurancaBazin ?? 0)})`
            : "Preencha os dividendos"
        }
        onScrollToResult={() =>
          resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
        }
      />
    </>
  );
}
