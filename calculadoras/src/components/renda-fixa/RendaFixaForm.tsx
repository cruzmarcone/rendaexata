"use client";

import React from "react";
import { RotateCcw } from "lucide-react";
import {
  DEFAULT_RENDA_FIXA_INPUT,
  PrazoUnidade,
  RendaFixaInput,
  TituloConfig,
  TituloModalidade,
} from "@/lib/renda-fixa";
import {
  calendarDaysToBusinessDays,
  getIOFRate,
  getRegressiveIRRate,
  monthsToCalendarDays,
} from "@/lib/tax";
import { formatDaysLabel, formatPercent } from "@/lib/formatters";
import { CurrencyInput } from "@/components/CurrencyInput";

interface RendaFixaFormProps {
  value: RendaFixaInput;
  onChange: (next: RendaFixaInput, fieldName: string, optionValue?: string) => void;
}

export function RendaFixaForm({ value, onChange }: RendaFixaFormProps) {
  const diasCorridos =
    value.unidadePrazo === "MESES"
      ? monthsToCalendarDays(value.prazo)
      : Math.round(value.prazo);
  const diasUteis = calendarDaysToBusinessDays(diasCorridos);
  const iofPct = getIOFRate(diasCorridos) * 100;
  const irPct = getRegressiveIRRate(diasCorridos) * 100;

  const updateGlobal = <K extends keyof RendaFixaInput>(
    key: K,
    fieldValue: RendaFixaInput[K],
    optionValue?: string
  ) => {
    onChange({ ...value, [key]: fieldValue }, key, optionValue);
  };

  const handleGlobalNumber = (
    key: "prazo" | "cdiAnual" | "ipcaAnual",
    raw: string,
    min: number,
    max: number
  ) => {
    const parsed = Number(raw.replace(",", "."));
    if (Number.isNaN(parsed)) return;
    const clamped = Math.min(max, Math.max(min, parsed));
    updateGlobal(key, clamped);
  };

  const handleUnidadeChange = (unidade: PrazoUnidade) => {
    if (unidade === value.unidadePrazo) return;
    const convertedPrazo =
      unidade === "DIAS"
        ? Math.max(1, monthsToCalendarDays(value.prazo))
        : Math.max(1, Math.round((value.prazo * 12) / 365));
    onChange(
      { ...value, unidadePrazo: unidade, prazo: convertedPrazo },
      "unidadePrazo",
      unidade.toLowerCase()
    );
  };

  const updateTitulo = <K extends keyof TituloConfig>(
    index: 0 | 1 | 2,
    key: K,
    fieldValue: TituloConfig[K],
    optionValue?: string
  ) => {
    const nextTitulos = [...value.titulos] as [
      TituloConfig,
      TituloConfig,
      TituloConfig
    ];
    nextTitulos[index] = { ...nextTitulos[index], [key]: fieldValue };
    onChange(
      { ...value, titulos: nextTitulos },
      `titulo_${index + 1}_${key}`,
      optionValue
    );
  };

  const handleModalidadeChange = (
    index: 0 | 1 | 2,
    modalidade: TituloModalidade
  ) => {
    const current = value.titulos[index];
    if (current.modalidade === modalidade) return;
    let defaultRate = current.taxa;
    if (modalidade === "POS_CDI") defaultRate = current.isentoIR ? 92 : 105;
    if (modalidade === "IPCA_MAIS") defaultRate = 6.5;
    if (modalidade === "PREFIXADO") defaultRate = 12.5;
    const nextTitulos = [...value.titulos] as [
      TituloConfig,
      TituloConfig,
      TituloConfig
    ];
    nextTitulos[index] = {
      ...current,
      modalidade,
      taxa: defaultRate,
    };
    onChange(
      { ...value, titulos: nextTitulos },
      `titulo_${index + 1}_modalidade`,
      modalidade.toLowerCase()
    );
  };

  return (
    <section
      aria-label="Parâmetros do comparador de renda fixa"
      className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-sm"
    >
      <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Dados da Aplicação &amp; Títulos
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Compare até 3 opções lado a lado em tempo real
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            onChange(DEFAULT_RENDA_FIXA_INPUT, "reset_defaults", "reset")
          }
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
          title="Restaurar valores padrão"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Padrão
        </button>
      </div>

      <div className="space-y-5">
        {/* Valores */}
        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Aporte &amp; Prazo
          </p>

          <CurrencyInput
            id="valorInicial"
            label="Valor Inicial"
            value={value.valorInicial}
            onChange={(v) => updateGlobal("valorInicial", v)}
          />

          <CurrencyInput
            id="aporteMensal"
            label="Aporte Mensal (opcional)"
            value={value.aporteMensal}
            onChange={(v) => updateGlobal("aporteMensal", v)}
            helperText="Cada aporte tem seu próprio prazo de IR/IOF."
          />

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="prazo"
                className="text-sm font-medium text-slate-700"
              >
                Prazo
              </label>
              <div className="inline-flex rounded-lg bg-slate-100 p-0.5">
                {(
                  [
                    { id: "MESES", label: "Meses" },
                    { id: "DIAS", label: "Dias" },
                  ] as { id: PrazoUnidade; label: string }[]
                ).map((opt) => {
                  const active = value.unidadePrazo === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleUnidadeChange(opt.id)}
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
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

            <input
              id="prazo"
              type="number"
              min={1}
              max={value.unidadePrazo === "MESES" ? 480 : 14600}
              value={value.prazo}
              onChange={(e) =>
                handleGlobalNumber(
                  "prazo",
                  e.target.value,
                  1,
                  value.unidadePrazo === "MESES" ? 480 : 14600
                )
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm transition focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 tabular-nums"
            />
            <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
              {formatDaysLabel(diasCorridos)} corridos (~
              {formatDaysLabel(diasUteis)} úteis) · IR de{" "}
              <strong className="text-slate-700">
                {formatPercent(irPct, 1)}
              </strong>
              {iofPct > 0 ? (
                <span className="text-amber-700">
                  {" "}
                  · IOF de{" "}
                  <strong>{formatPercent(iofPct, 0)}</strong> (resgate &lt; 30
                  dias)
                </span>
              ) : (
                " · Isento de IOF (≥ 30 dias)"
              )}
            </p>
          </div>
        </div>

        <hr className="border-slate-100" />

        {/* Indicadores */}
        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Cenário Macroeconômico
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="cdiAnual"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                CDI Anual
              </label>
              <div className="relative flex items-center">
                <input
                  id="cdiAnual"
                  type="number"
                  step="0.05"
                  min={0}
                  max={60}
                  value={value.cdiAnual}
                  onChange={(e) =>
                    handleGlobalNumber("cdiAnual", e.target.value, 0, 60)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-3 pr-10 text-sm font-semibold text-slate-900 shadow-sm transition focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15 tabular-nums"
                />
                <span className="pointer-events-none absolute right-2.5 text-[11px] font-medium text-slate-500">
                  % a.a.
                </span>
              </div>
            </div>

            <div>
              <label
                htmlFor="ipcaAnual"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                IPCA Estimado
              </label>
              <div className="relative flex items-center">
                <input
                  id="ipcaAnual"
                  type="number"
                  step="0.1"
                  min={0}
                  max={50}
                  value={value.ipcaAnual}
                  onChange={(e) =>
                    handleGlobalNumber("ipcaAnual", e.target.value, 0, 50)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-3 pr-10 text-sm font-semibold text-slate-900 shadow-sm transition focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15 tabular-nums"
                />
                <span className="pointer-events-none absolute right-2.5 text-[11px] font-medium text-slate-500">
                  % a.a.
                </span>
              </div>
            </div>
          </div>
        </div>

        <hr className="border-slate-100" />

        {/* Títulos */}
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Títulos para Comparar (até 3)
          </p>

          {value.titulos.map((titulo, idx) => {
            const index = idx as 0 | 1 | 2;
            const isOptional = index === 2;
            const active = !isOptional || titulo.ativo;
            const rateUnit =
              titulo.modalidade === "POS_CDI"
                ? "% CDI"
                : titulo.modalidade === "IPCA_MAIS"
                ? "% + IPCA"
                : "% a.a.";

            return (
              <div
                key={titulo.id}
                className={`rounded-xl border p-3.5 transition ${
                  active
                    ? "border-slate-200 bg-slate-50/70"
                    : "border-dashed border-slate-200 bg-white opacity-70"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-1 items-center gap-2">
                    <span
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{ backgroundColor: titulo.cor }}
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      aria-label={`Nome do título ${index + 1}`}
                      value={titulo.nome}
                      onChange={(e) =>
                        updateTitulo(index, "nome", e.target.value)
                      }
                      disabled={!active}
                      maxLength={28}
                      className="min-w-0 flex-1 rounded-md border border-transparent bg-transparent px-1 py-0.5 text-sm font-semibold text-slate-900 focus:border-slate-300 focus:bg-white focus:outline-none"
                    />
                  </div>
                  {isOptional ? (
                    <button
                      type="button"
                      onClick={() =>
                        updateTitulo(
                          index,
                          "ativo",
                          !titulo.ativo,
                          !titulo.ativo ? "on" : "off"
                        )
                      }
                      className="shrink-0 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      {titulo.ativo ? "Ocultar" : "Incluir"}
                    </button>
                  ) : null}
                </div>

                {active ? (
                  <div className="mt-3 space-y-2.5">
                    <div className="grid grid-cols-3 gap-1 rounded-lg bg-white p-0.5 ring-1 ring-slate-200/80">
                      {(
                        [
                          { id: "POS_CDI", label: "% CDI" },
                          { id: "IPCA_MAIS", label: "IPCA +" },
                          { id: "PREFIXADO", label: "Prefixado" },
                        ] as { id: TituloModalidade; label: string }[]
                      ).map((mod) => {
                        const modActive = titulo.modalidade === mod.id;
                        return (
                          <button
                            key={mod.id}
                            type="button"
                            onClick={() => handleModalidadeChange(index, mod.id)}
                            className={`rounded-md py-1 text-[11px] font-semibold transition ${
                              modActive
                                ? "bg-slate-900 text-white"
                                : "text-slate-600 hover:text-slate-900"
                            }`}
                          >
                            {mod.label}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-2.5">
                      <div className="relative flex flex-1 items-center">
                        <input
                          type="number"
                          step={titulo.modalidade === "POS_CDI" ? "1" : "0.1"}
                          min={0}
                          max={titulo.modalidade === "POS_CDI" ? 300 : 60}
                          aria-label={`Taxa de ${titulo.nome}`}
                          value={titulo.taxa}
                          onChange={(e) => {
                            const parsed = Number(
                              e.target.value.replace(",", ".")
                            );
                            if (Number.isNaN(parsed)) return;
                            const max =
                              titulo.modalidade === "POS_CDI" ? 300 : 60;
                            updateTitulo(
                              index,
                              "taxa",
                              Math.min(max, Math.max(0, parsed))
                            );
                          }}
                          className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-3 pr-16 text-sm font-semibold text-slate-900 shadow-sm focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 tabular-nums"
                        />
                        <span className="pointer-events-none absolute right-2.5 text-[11px] font-medium text-slate-500">
                          {rateUnit}
                        </span>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={titulo.isentoIR}
                        onClick={() =>
                          updateTitulo(
                            index,
                            "isentoIR",
                            !titulo.isentoIR,
                            !titulo.isentoIR ? "isento" : "tributado"
                          )
                        }
                        className={`shrink-0 rounded-lg border px-2.5 py-2 text-[11px] font-semibold transition ${
                          titulo.isentoIR
                            ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        }`}
                        title="Alternar isenção de IR e IOF (ex.: LCI/LCA/CRI/CRA)"
                      >
                        {titulo.isentoIR ? "Isento IR" : "Com IR"}
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
