"use client";

import React, { useMemo, useState } from "react";
import { ArrowLeft, Calculator } from "lucide-react";
import {
  DEFAULT_SIMULATION_INPUT,
  SimulationInput,
  simulateComparison,
} from "@/lib/finance";
import { SimulatorForm } from "./SimulatorForm";
import { VerdictCard } from "./VerdictCard";
import { KpiCards } from "./KpiCards";
import { EvolutionChart } from "./EvolutionChart";
import { MonthlyTable } from "./MonthlyTable";
import { FaqSection } from "./FaqSection";

export function SimulatorClient() {
  const [input, setInput] = useState<SimulationInput>(DEFAULT_SIMULATION_INPUT);

  const result = useMemo(() => simulateComparison(input), [input]);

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
              <span>Voltar ao Renda Exata</span>
            </a>
            <span className="text-xs font-extrabold tracking-tight text-slate-900 sm:text-sm">
              Renda<span className="text-emerald-600">Exata</span>
            </span>
          </div>

          <div className="flex items-center gap-3 pb-1">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-emerald-400 shadow-sm">
              <Calculator className="h-5 w-5" aria-hidden="true" />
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
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Formulário à esquerda no desktop */}
          <div className="lg:col-span-4">
            <SimulatorForm value={input} onChange={setInput} />
          </div>

          {/* Resultados à direita no desktop */}
          <div className="space-y-6 lg:col-span-8">
            <VerdictCard
              result={result}
              comImpostoRenda={input.comImpostoRenda}
            />
            <KpiCards
              result={result}
              comImpostoRenda={input.comImpostoRenda}
            />
            <EvolutionChart series={result.seriesMensal} />
            <MonthlyTable series={result.seriesMensal} />
          </div>
        </div>

        <FaqSection />

        <footer className="mt-10 border-t border-slate-200/80 pt-6 text-center text-xs leading-relaxed text-slate-500 space-y-2">
          <p>
            Simulação com conversão composta de taxas anuais para mensais. Não
            considera seguros (MIP/DFI), taxas administrativas ou TR/IPCA do
            contrato. No cenário Investir, os aportes extras continuam até o
            prazo original do financiamento.
          </p>
          <p>
            <strong className="font-semibold text-slate-700">
              Aviso Legal:
            </strong>{" "}
            As ferramentas e simulações deste site têm caráter estritamente
            educativo e informativo, não constituindo recomendação de
            investimento ou consultoria financeira.
          </p>
        </footer>
      </main>
    </div>
  );
}
