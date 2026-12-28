"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import {
  DEFAULT_SIMULATION_INPUT,
  SimulationInput,
  simulateComparison,
} from "@/lib/finance";
import { trackEvent } from "@/lib/analytics";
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
      <header className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="mb-4 flex items-center justify-between gap-4 border-b border-slate-100 pb-3">
            <a
              href="../"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition-colors hover:text-emerald-600 sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Voltar ao RendaExata</span>
            </a>
            <a href="../" className="inline-flex items-center gap-2">
              <span
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0F172A]"
                aria-hidden="true"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M5 8.2h11.2L19 11H5V8.2Z" fill="#10B981" />
                  <rect
                    x="5"
                    y="13.2"
                    width="14"
                    height="2.8"
                    rx="1"
                    fill="#059669"
                  />
                </svg>
              </span>
              <span className="font-display text-sm font-extrabold tracking-[-0.02em] text-[#0F172A] sm:text-base">
                Renda<span className="text-[#059669]">Exata</span>
              </span>
            </a>
          </div>

          <div className="flex items-center gap-3 pb-1">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F172A] shadow-sm"
              aria-hidden="true"
            >
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M5 8.2h11.2L19 11H5V8.2Z" fill="#10B981" />
                <rect
                  x="5"
                  y="13.2"
                  width="14"
                  height="2.8"
                  rx="1"
                  fill="#059669"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                Amortizar Financiamento ou Investir?
              </h1>
              <p className="text-xs sm:text-sm text-slate-500">
                Simulador financeiro completo para comparar amortização (SAC ou
                Price) contra Renda Fixa no Brasil
              </p>
            </div>
          </div>
        </div>
      </header>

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

        <footer className="mt-10 border-t border-slate-200/80 pt-6 text-center text-xs leading-relaxed text-slate-500 space-y-3">
          <p>
            Simulação com conversão composta de taxas anuais para mensais. Não
            considera seguros (MIP/DFI), taxas administrativas ou TR/IPCA do
            contrato. No cenário Investir, os aportes extras continuam até o
            prazo original do financiamento.{" "}
            <a
              href="#como-calculamos"
              className="font-medium text-slate-600 underline underline-offset-2 hover:text-slate-900"
            >
              Veja a metodologia completa
            </a>
            .
          </p>
          <p>
            <strong className="font-semibold text-slate-700">
              Aviso Legal:
            </strong>{" "}
            As ferramentas e simulações deste site têm caráter estritamente
            educativo e informativo, não constituindo recomendação de
            investimento ou consultoria financeira.
          </p>
          <nav aria-label="Links institucionais" className="pt-2">
            <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-slate-600">
              <li>
                <a href="/" className="transition-colors hover:text-slate-900">
                  Início
                </a>
              </li>
              <li>
                <a
                  href="/sobre/"
                  className="transition-colors hover:text-slate-900"
                >
                  Sobre
                </a>
              </li>
              <li>
                <a
                  href="/privacidade/"
                  className="transition-colors hover:text-slate-900"
                >
                  Política de Privacidade
                </a>
              </li>
              <li>
                <a
                  href="/termos/"
                  className="transition-colors hover:text-slate-900"
                >
                  Termos de Uso
                </a>
              </li>
              <li>
                <a
                  href="/contato/"
                  className="transition-colors hover:text-slate-900"
                >
                  Contato
                </a>
              </li>
            </ul>
          </nav>
        </footer>
      </main>
    </div>
  );
}
