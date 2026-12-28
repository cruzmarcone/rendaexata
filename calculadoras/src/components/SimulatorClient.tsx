"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  DEFAULT_SIMULATION_INPUT,
  SimulationInput,
  simulateComparison,
} from "@/lib/finance";
import { trackEvent } from "@/lib/analytics";
import { ToolHeader } from "./shared/ToolHeader";
import { ToolFooter } from "./shared/ToolFooter";
import { SimulatorForm } from "./SimulatorForm";
import { VerdictCard } from "./VerdictCard";
import { KpiCards } from "./KpiCards";
import { EvolutionChart } from "./EvolutionChart";
import { MonthlyTable } from "./MonthlyTable";
import { FaqSection } from "./FaqSection";
import { AssumptionsNotice } from "./AssumptionsNotice";
import { MethodologySection } from "./MethodologySection";
import { GuideSection } from "./GuideSection";

// Campos de escolha (sem valor financeiro): podemos registrar a opção escolhida.
const CATEGORICAL_FIELDS: ReadonlyArray<keyof SimulationInput> = [
  "sistemaAmortizacao",
  "estrategiaAmortizacao",
  "comImpostoRenda",
];

function categoricalValue(field: keyof SimulationInput, input: SimulationInput): string {
  if (field === "comImpostoRenda") return input.comImpostoRenda ? "com_ir" : "isento";
  return String(input[field]).toLowerCase();
}

export function SimulatorClient() {
  const [input, setInput] = useState<SimulationInput>(DEFAULT_SIMULATION_INPUT);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [resultVisible, setResultVisible] = useState(false);
  const trackedFieldsRef = useRef<Set<string>>(new Set());
  const resultTrackedRef = useRef(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const result = useMemo(() => simulateComparison(input), [input]);

  // Mede o uso do simulador apenas com nomes de campos e opções — nunca com valores digitados.
  const handleChange = (next: SimulationInput) => {
    const changed = (Object.keys(next) as (keyof SimulationInput)[]).filter(
      (key) => next[key] !== input[key]
    );
    setInput(next);
    if (changed.length === 0) return;

    if (!hasInteracted) {
      setHasInteracted(true);
      trackEvent("simulation_start", { first_field: changed[0] });
    }

    if (next === DEFAULT_SIMULATION_INPUT) {
      trackEvent("simulation_field_change", { field_name: "reset_defaults" });
      return;
    }

    for (const field of changed) {
      if (CATEGORICAL_FIELDS.includes(field)) {
        trackEvent("simulation_field_change", {
          field_name: field,
          option_value: categoricalValue(field, next),
        });
      } else if (!trackedFieldsRef.current.has(field)) {
        trackedFieldsRef.current.add(field);
        trackEvent("simulation_field_change", { field_name: field });
      }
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

  // "Chegou ao resultado": interagiu com o formulário e o veredito ficou visível.
  useEffect(() => {
    if (!hasInteracted || !resultVisible || resultTrackedRef.current) return;
    resultTrackedRef.current = true;
    trackEvent("simulation_result_view", {
      verdict: result.vencedor.toLowerCase(),
      sistema: input.sistemaAmortizacao.toLowerCase(),
      estrategia: input.estrategiaAmortizacao.toLowerCase(),
      com_ir: input.comImpostoRenda,
    });
  }, [
    hasInteracted,
    resultVisible,
    result.vencedor,
    input.sistemaAmortizacao,
    input.estrategiaAmortizacao,
    input.comImpostoRenda,
  ]);

  return (
    <div className="min-h-screen bg-slate-50">
      <ToolHeader
        activeTool="amortizacao"
        title="Amortizar Financiamento ou Investir?"
        subtitle="Simulador financeiro completo para comparar amortização (SAC ou Price) contra Renda Fixa no Brasil"
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div
          id="simulador"
          className="grid scroll-mt-6 grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start"
        >
          {/* Formulário à esquerda no desktop */}
          <div className="lg:col-span-4">
            <SimulatorForm value={input} onChange={handleChange} />
          </div>

          {/* Resultados à direita no desktop */}
          <div className="space-y-6 lg:col-span-8">
            <AssumptionsNotice />
            <div ref={resultRef}>
              <VerdictCard
                input={input}
                result={result}
                comImpostoRenda={input.comImpostoRenda}
              />
            </div>
            <KpiCards
              result={result}
              comImpostoRenda={input.comImpostoRenda}
            />
            <EvolutionChart series={result.seriesMensal} />
            <MonthlyTable series={result.seriesMensal} />
          </div>
        </div>

        <MethodologySection />

        <GuideSection />

        <FaqSection />

        <ToolFooter note="Simulação com conversão composta de taxas anuais para mensais. Não considera seguros (MIP/DFI), taxas administrativas ou TR/IPCA do contrato. No cenário Investir, os aportes extras continuam até o prazo original do financiamento." />
      </main>
    </div>
  );
}
