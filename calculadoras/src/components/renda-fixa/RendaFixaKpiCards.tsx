"use client";

import React from "react";
import { Percent, Scale, Wallet } from "lucide-react";
import { RendaFixaSimulationResult } from "@/lib/renda-fixa";
import { formatBRL, formatDaysLabel, formatPercent } from "@/lib/formatters";

interface RendaFixaKpiCardsProps {
  result: RendaFixaSimulationResult;
}

export function RendaFixaKpiCards({ result }: RendaFixaKpiCardsProps) {
  const { vencedor, destaqueEquivalencia } = result;

  return (
    <section
      aria-label="Indicadores principais"
      className="grid grid-cols-1 gap-4 sm:grid-cols-3"
    >
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Saldo Líquido Real (hoje)
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <Wallet className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-3 text-2xl font-bold tracking-tight text-emerald-600 tabular-nums">
          {formatBRL(vencedor.saldoLiquidoReal)}
        </p>
        <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
          {vencedor.nome} em poder de compra de hoje · Nominal:{" "}
          <span className="font-medium text-slate-700">
            {formatBRL(vencedor.saldoLiquidoNominal)}
          </span>
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Taxa Real Líquida
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-900">
            <Percent className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
          {formatPercent(vencedor.taxaRealLiquidaAnual)}{" "}
          <span className="text-sm font-semibold text-slate-500">a.a.</span>
        </p>
        <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
          Acima do IPCA · Nominal líquida:{" "}
          <span className="font-medium text-slate-700">
            {formatPercent(vencedor.taxaAnualLiquidaEfetiva)} a.a.
          </span>
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {destaqueEquivalencia.tipo === "CDB_PARA_EMPATE_ISENTO"
              ? "CDB Equivalente"
              : "LCI/LCA Equivalente"}
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-900">
            <Scale className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
          {formatPercent(destaqueEquivalencia.equivalentePctCdi)}{" "}
          <span className="text-sm font-semibold text-slate-500">CDI</span>
        </p>
        <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
          Empate com {destaqueEquivalencia.tituloReferenciaNome} em{" "}
          {formatDaysLabel(destaqueEquivalencia.diasCorridos)} (
          {formatPercent(destaqueEquivalencia.equivalenteAnualPct)} a.a.)
        </p>
      </div>
    </section>
  );
}
