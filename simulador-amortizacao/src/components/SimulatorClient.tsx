"use client";

import React, { useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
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

        <footer className="mt-10 border-t border-slate-200/80 pt-6 text-center text-xs leading-relaxed text-slate-500 space-y-3">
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
          <nav aria-label="Links institucionais" className="pt-2">
            <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-slate-600">
              <li>
                <a href="/" className="transition-colors hover:text-slate-900">
                  Início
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
