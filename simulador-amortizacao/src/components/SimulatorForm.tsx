"use client";

import React from "react";
import { RotateCcw } from "lucide-react";
import {
  AmortizationStrategy,
  AmortizationSystem,
  DEFAULT_SIMULATION_INPUT,
  SimulationInput,
} from "@/lib/finance";
import { CurrencyInput } from "./CurrencyInput";

interface SimulatorFormProps {
  value: SimulationInput;
  onChange: (next: SimulationInput) => void;
}

export function SimulatorForm({ value, onChange }: SimulatorFormProps) {
  const updateField = <K extends keyof SimulationInput>(
    key: K,
    fieldValue: SimulationInput[K]
  ) => {
    onChange({ ...value, [key]: fieldValue });
  };

  const handleNumberChange = (
    key: "prazoRestante" | "taxaJurosAnual" | "rentabilidadeAnual",
    raw: string,
    min: number,
    max: number
  ) => {
    const normalized = raw.replace(",", ".");
    const parsed = Number(normalized);
    if (Number.isNaN(parsed)) return;
    const clamped = Math.min(max, Math.max(min, parsed));
    updateField(key, clamped);
  };

  return (
    <section
      aria-label="Parâmetros da simulação"
      className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-sm"
    >
      <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Dados do Financiamento &amp; Investimento
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Ajuste os valores para simular em tempo real
          </p>
        </div>
        <button
          type="button"
          onClick={() => onChange(DEFAULT_SIMULATION_INPUT)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
          title="Restaurar valores padrão"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Padrão
        </button>
      </div>

      <div className="space-y-5">
        {/* Bloco Financiamento */}
        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Seu Financiamento
          </p>

          <CurrencyInput
            id="saldoDevedorAtual"
            label="Saldo Devedor Atual"
            value={value.saldoDevedorAtual}
            onChange={(v) => updateField("saldoDevedorAtual", v)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="prazoRestante"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Prazo Restante (Meses)
              </label>
              <input
                id="prazoRestante"
                type="number"
                min={1}
                max={480}
                value={value.prazoRestante}
                onChange={(e) =>
                  handleNumberChange("prazoRestante", e.target.value, 1, 480)
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm transition focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
            </div>

            <div>
              <label
                htmlFor="taxaJurosAnual"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Taxa de Juros (% ao ano)
              </label>
              <div className="relative flex items-center">
                <input
                  id="taxaJurosAnual"
                  type="number"
                  step="0.1"
                  min={0}
                  max={60}
                  value={value.taxaJurosAnual}
                  onChange={(e) =>
                    handleNumberChange("taxaJurosAnual", e.target.value, 0, 60)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-3.5 pr-12 text-sm font-semibold text-slate-900 shadow-sm transition focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                />
                <span className="pointer-events-none absolute right-3.5 text-xs font-medium text-slate-500">
                  % a.a.
                </span>
              </div>
            </div>
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-700 mb-1.5">
              Sistema de Amortização
            </span>
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
              {(["SAC", "PRICE"] as AmortizationSystem[]).map((sys) => {
                const active = value.sistemaAmortizacao === sys;
                return (
                  <button
                    key={sys}
                    type="button"
                    onClick={() => updateField("sistemaAmortizacao", sys)}
                    className={`rounded-lg py-2 text-sm font-semibold transition ${
                      active
                        ? "bg-slate-900 text-white shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {sys === "SAC" ? "SAC" : "Price"}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <hr className="border-slate-100" />

        {/* Bloco Aportes & Estratégia */}
        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Aportes Extras &amp; Estratégia
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CurrencyInput
              id="aporteExtraMensal"
              label="Aporte Extra Mensal"
              value={value.aporteExtraMensal}
              onChange={(v) => updateField("aporteExtraMensal", v)}
            />

            <CurrencyInput
              id="aporteExtraUnico"
              label="Aporte Extra Único Hoje"
              value={value.aporteExtraUnico}
              onChange={(v) => updateField("aporteExtraUnico", v)}
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-700 mb-1.5">
              Estratégia de Amortização
            </span>
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
              {(
                [
                  { id: "REDUZIR_PRAZO", label: "Reduzir Prazo" },
                  { id: "REDUZIR_PARCELA", label: "Reduzir Parcela" },
                ] as { id: AmortizationStrategy; label: string }[]
              ).map((opt) => {
                const active = value.estrategiaAmortizacao === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateField("estrategiaAmortizacao", opt.id)}
                    className={`rounded-lg py-2 px-2 text-xs sm:text-sm font-semibold transition ${
                      active
                        ? "bg-slate-900 text-white shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <hr className="border-slate-100" />

        {/* Bloco Investimento */}
        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Cenário Renda Fixa
          </p>

          <div>
            <label
              htmlFor="rentabilidadeAnual"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Rentabilidade do Investimento (% ao ano)
            </label>
            <div className="relative flex items-center">
              <input
                id="rentabilidadeAnual"
                type="number"
                step="0.1"
                min={0}
                max={60}
                value={value.rentabilidadeAnual}
                onChange={(e) =>
                  handleNumberChange("rentabilidadeAnual", e.target.value, 0, 60)
                }
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-3.5 pr-12 text-sm font-semibold text-slate-900 shadow-sm transition focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
              />
              <span className="pointer-events-none absolute right-3.5 text-xs font-medium text-slate-500">
                % a.a.
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
            <div className="pr-3">
              <span className="block text-sm font-medium text-slate-800">
                Imposto de Renda no Investimento
              </span>
              <span className="block text-xs text-slate-500 mt-0.5">
                {value.comImpostoRenda
                  ? "Tabela Regressiva (22,5% a 15% sobre o rendimento)"
                  : "Isento de IR (LCI, LCA, CRI, CRA ou Debêntures Incentivadas)"}
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={value.comImpostoRenda}
              aria-label="Alternar Imposto de Renda no Investimento"
              onClick={() =>
                updateField("comImpostoRenda", !value.comImpostoRenda)
              }
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 ${
                value.comImpostoRenda ? "bg-emerald-600" : "bg-slate-300"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ${
                  value.comImpostoRenda ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
