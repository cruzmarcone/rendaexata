"use client";

import React from "react";
import { Clock, PiggyBank, ShieldCheck } from "lucide-react";
import { SimulationResult } from "@/lib/finance";
import { formatBRL, formatMonthsAsYearsAndMonths } from "@/lib/formatters";

interface KpiCardsProps {
  result: SimulationResult;
  comImpostoRenda: boolean;
}

export function KpiCards({ result, comImpostoRenda }: KpiCardsProps) {
  return (
    <section
      aria-label="Indicadores principais"
      className="grid grid-cols-1 sm:grid-cols-3 gap-4"
    >
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Economia de Juros
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-900">
            <ShieldCheck className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-3 text-2xl font-bold text-slate-900 tracking-tight tabular-nums">
          {formatBRL(result.economiaJuros)}
        </p>
        <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
          Juros totais caem de{" "}
          <span className="font-medium text-slate-700">
            {formatBRL(result.totalJurosBase)}
          </span>{" "}
          para{" "}
          <span className="font-medium text-slate-700">
            {formatBRL(result.totalJurosAmortizado)}
          </span>
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Tempo Reduzido
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-900">
            <Clock className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-3 text-2xl font-bold text-slate-900 tracking-tight tabular-nums">
          {result.mesesEconomizados}{" "}
          <span className="text-base font-semibold text-slate-600">
            {result.mesesEconomizados === 1 ? "mês" : "meses"}
          </span>
        </p>
        <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
          {result.mesesEconomizados > 0
            ? `${formatMonthsAsYearsAndMonths(
                result.mesesEconomizados
              )} a menos (quitação em ${result.mesesAmortizado} meses)`
            : `Prazo mantido em ${result.mesesBase} meses`}
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Patrimônio Investido
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <PiggyBank className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-3 text-2xl font-bold text-emerald-600 tracking-tight tabular-nums">
          {formatBRL(result.saldoLiquidoInvestidoFinal)}
        </p>
        <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
          Lucro líquido de{" "}
          <span className="font-medium text-slate-700">
            {formatBRL(result.rendimentoLiquidoInvestido)}
          </span>{" "}
          {comImpostoRenda
            ? `(IR pago: ${formatBRL(result.totalImpostoRendaPago)})`
            : "(isento de IR)"}
        </p>
      </div>
    </section>
  );
}
