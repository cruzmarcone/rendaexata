"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  DEFAULT_RENDA_FIXA_INPUT,
  RendaFixaInput,
  simulateRendaFixa,
} from "@/lib/renda-fixa";
import {
  AnalyticsFieldName,
  AnalyticsOptionValue,
  trackEvent,
} from "@/lib/analytics";
import { formatBRL } from "@/lib/formatters";
import { MobileResultBar } from "@/components/shared/MobileResultBar";
import { ChartSkeleton } from "@/components/shared/ChartSkeleton";
import { RendaFixaForm } from "./RendaFixaForm";
import { RendaFixaAssumptionsNotice } from "./RendaFixaAssumptionsNotice";
import { RendaFixaVerdictCard } from "./RendaFixaVerdictCard";
import { RendaFixaKpiCards } from "./RendaFixaKpiCards";
import { RendaFixaTable } from "./RendaFixaTable";

const RendaFixaChart = dynamic(
  () => import("./RendaFixaChart").then((m) => m.RendaFixaChart),
  { ssr: false, loading: () => <ChartSkeleton /> }
);

export function RendaFixaClient() {
  const [input, setInput] = useState<RendaFixaInput>(DEFAULT_RENDA_FIXA_INPUT);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [resultVisible, setResultVisible] = useState(false);
  const trackedFieldsRef = useRef<Set<string>>(new Set());
  const resultTrackedRef = useRef(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const result = useMemo(() => simulateRendaFixa(input), [input]);

  const handleChange = (
    next: RendaFixaInput,
    fieldName: string,
    optionValue?: string
  ) => {
    setInput(next);
    const typedField = fieldName as AnalyticsFieldName;
    if (!hasInteracted) {
      setHasInteracted(true);
      trackEvent("simulation_start", {
        tool_name: "renda_fixa",
        first_field: typedField,
      });
    }

    if (optionValue !== undefined) {
      trackEvent("simulation_field_change", {
        tool_name: "renda_fixa",
        field_name: typedField,
        option_value: optionValue as AnalyticsOptionValue,
      });
    } else if (!trackedFieldsRef.current.has(fieldName)) {
      trackedFieldsRef.current.add(fieldName);
      trackEvent("simulation_field_change", {
        tool_name: "renda_fixa",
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
      tool_name: "renda_fixa",
      winner_exempt: result.vencedor.isentoIR,
      winner_modality: result.vencedor.modalidade.toLowerCase() as
        | "pos_cdi"
        | "ipca_mais"
        | "prefixado",
      unidade_prazo: input.unidadePrazo.toLowerCase() as "meses" | "dias",
    });
  }, [
    hasInteracted,
    resultVisible,
    result.vencedor.isentoIR,
    result.vencedor.modalidade,
    input.unidadePrazo,
  ]);

  return (
    <>
      <div
        id="simulador"
        className="grid scroll-mt-6 grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start"
      >
        <div className="lg:col-span-4">
          <RendaFixaForm value={input} onChange={handleChange} />
        </div>

        <div className="space-y-6 lg:col-span-8">
          <RendaFixaAssumptionsNotice />
          <div ref={resultRef} className="scroll-mt-4">
            <RendaFixaVerdictCard input={input} result={result} />
          </div>
          <RendaFixaKpiCards result={result} />
          <RendaFixaTable result={result} />
          <RendaFixaChart result={result} />
        </div>
      </div>

      <MobileResultBar
        visible={!resultVisible}
        badge={
          result.empateTecnico
            ? "Empate técnico"
            : `${result.vencedor.nome} vence`
        }
        headline={
          result.empateTecnico
            ? formatBRL(result.vencedor.saldoLiquidoReal)
            : `+${formatBRL(result.diferencaRealParaSegundo)} real`
        }
        onScrollToResult={() =>
          resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
        }
      />
    </>
  );
}
