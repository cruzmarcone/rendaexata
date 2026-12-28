"use client";

import React from "react";
import { Calculator, Clock, Repeat, Target } from "lucide-react";
import { PrecoTetoInput, PrecoTetoResult } from "@/lib/preco-teto";
import {
  formatBRL,
  formatInteger,
  formatMonthsAsYearsAndMonths,
  formatPercent,
} from "@/lib/formatters";

interface PrecoTetoKpiCardsProps {
  input: PrecoTetoInput;
  result: PrecoTetoResult;
}

export function PrecoTetoKpiCards({ input, result }: PrecoTetoKpiCardsProps) {
  const isAcao = input.tipoAtivo === "ACAO";
  const unidade = isAcao ? "ações" : "cotas";

  return (
    <section
      aria-label="Indicadores de preço teto e bola de neve"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {/* Bazin */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Preço Teto Bazin
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <Target className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
          {result.precoTetoBazin !== null
            ? formatBRL(result.precoTetoBazin)
            : "—"}
        </p>
        <p className="mt-1.5 text-xs tabular-nums">
          {result.margemSegurancaBazin !== null ? (
            <span
              className={
                result.margemSegurancaBazin >= 0
                  ? "font-semibold text-emerald-700"
                  : "font-semibold text-amber-700"
              }
            >
              Margem: {result.margemSegurancaBazin >= 0 ? "+" : ""}
              {formatPercent(result.margemSegurancaBazin)}
            </span>
          ) : (
            <span className="text-slate-500">DY mínimo não informado</span>
          )}
        </p>
      </div>

      {/* Graham */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {isAcao ? "Preço Justo Graham" : "Dividend Yield Atual"}
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-900">
            <Calculator className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
          {isAcao
            ? result.precoJustoGraham !== null
              ? formatBRL(result.precoJustoGraham)
              : "—"
            : formatPercent(result.dyAtualPercent)}
        </p>
        <p className="mt-1.5 text-xs tabular-nums">
          {isAcao ? (
            result.margemSegurancaGraham !== null ? (
              <span
                className={
                  result.margemSegurancaGraham >= 0
                    ? "font-semibold text-emerald-700"
                    : "font-semibold text-amber-700"
                }
              >
                Margem: {result.margemSegurancaGraham >= 0 ? "+" : ""}
                {formatPercent(result.margemSegurancaGraham)}
              </span>
            ) : (
              <span className="text-slate-500">Informe LPA e VPA &gt; 0</span>
            )
          ) : (
            <span className="text-slate-500">
              Graham se aplica apenas a ações
            </span>
          )}
        </p>
      </div>

      {/* Magic Number */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Magic Number
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-900">
            <Repeat className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
          {result.magicNumber !== null
            ? `${formatInteger(result.magicNumber)} `
            : "—"}
          {result.magicNumber !== null ? (
            <span className="text-sm font-semibold text-slate-500">
              {unidade}
            </span>
          ) : null}
        </p>
        <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
          {result.patrimonioMagicNumber !== null
            ? `~${formatBRL(result.patrimonioMagicNumber)} investidos`
            : "Informe cotação e dividendo"}
        </p>
      </div>

      {/* Ponto de virada */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Ponto de Virada
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <Clock className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-3 text-2xl font-bold tracking-tight text-emerald-600 tabular-nums">
          {result.mesPontoVirada === 0
            ? "Já atingido!"
            : result.mesPontoVirada !== null
            ? `Mês ${result.mesPontoVirada}`
            : "—"}
        </p>
        <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
          {result.mesPontoVirada === 0
            ? "Proventos já compram 1+/mês"
            : result.mesPontoVirada !== null
            ? formatMonthsAsYearsAndMonths(result.mesPontoVirada)
            : "Acima de 50 anos"}
        </p>
      </div>
    </section>
  );
}
