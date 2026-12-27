"use client";

import React from "react";
import { Award, CheckCircle2, Info, TrendingUp } from "lucide-react";
import { SimulationResult } from "@/lib/finance";
import {
  formatBRL,
  formatMonthsAsYearsAndMonths,
  formatPercent,
} from "@/lib/formatters";

interface VerdictCardProps {
  result: SimulationResult;
  comImpostoRenda: boolean;
}

export function VerdictCard({ result, comImpostoRenda }: VerdictCardProps) {
  const isInvestir = result.vencedor === "INVESTIR";
  const isAmortizar = result.vencedor === "AMORTIZAR";

  const badgeText = isInvestir
    ? "Investir em Renda Fixa vence"
    : isAmortizar
    ? "Amortizar o Financiamento vence"
    : "Empate técnico";

  const accentClasses = isInvestir
    ? "border-emerald-200 bg-gradient-to-br from-emerald-50/90 via-white to-white"
    : isAmortizar
    ? "border-slate-300 bg-gradient-to-br from-slate-100/90 via-white to-white"
    : "border-slate-200 bg-white";

  const pillClasses = isInvestir
    ? "bg-emerald-600 text-white"
    : isAmortizar
    ? "bg-slate-900 text-white"
    : "bg-slate-600 text-white";

  return (
    <section
      aria-label="Veredito da simulação"
      className={`rounded-2xl border p-5 sm:p-6 shadow-sm ${accentClasses}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${pillClasses}`}
        >
          {isInvestir ? (
            <TrendingUp className="h-3.5 w-3.5" />
          ) : (
            <Award className="h-3.5 w-3.5" />
          )}
          {badgeText}
        </span>

        <span className="text-xs font-medium text-slate-500">
          Taxas mensais equivalentes: Financiamento{" "}
          <strong className="text-slate-700">
            {formatPercent(result.taxaMensalFinanciamento * 100)}
          </strong>{" "}
          vs Investimento bruto{" "}
          <strong className="text-slate-700">
            {formatPercent(result.taxaMensalInvestimento * 100)}
          </strong>
        </span>
      </div>

      {result.vencedor === "EMPATE" ? (
        <div>
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
            Sem diferença financeira relevante
          </h3>
          <p className="mt-1.5 text-sm text-slate-600">
            Informe um aporte extra mensal ou único para comparar o ganho de
            juros economizados na amortização contra o rendimento líquido na
            Renda Fixa.
          </p>
        </div>
      ) : (
        <div>
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
            {isInvestir
              ? "Investir o dinheiro extra gera "
              : "Amortizar o financiamento economiza "}
            <span
              className={isInvestir ? "text-emerald-600" : "text-slate-900 underline decoration-emerald-500 decoration-2 underline-offset-4"}
            >
              {formatBRL(result.diferencaReais)}
            </span>{" "}
            a mais
          </h3>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            {isInvestir ? (
              <>
                Ao manter o financiamento original e investir os aportes{" "}
                {comImpostoRenda ? "(já descontando o IR regressivo)" : "(isento de IR)"}
                , o seu rendimento líquido acumulado de{" "}
                <strong className="text-slate-800">
                  {formatBRL(result.rendimentoLiquidoInvestido)}
                </strong>{" "}
                supera os{" "}
                <strong className="text-slate-800">
                  {formatBRL(result.economiaJuros)}
                </strong>{" "}
                que seriam economizados em juros.
              </>
            ) : (
              <>
                Amortizar a dívida reduz{" "}
                <strong className="text-slate-800">
                  {formatBRL(result.economiaJuros)}
                </strong>{" "}
                em juros futuros, superando o rendimento líquido de{" "}
                <strong className="text-slate-800">
                  {formatBRL(result.rendimentoLiquidoInvestido)}
                </strong>{" "}
                que seria obtido na Renda Fixa{" "}
                {comImpostoRenda ? "após o IR regressivo" : "isenta de IR"}.
              </>
            )}
          </p>
        </div>
      )}

      <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-white/80 p-3 text-xs text-slate-600">
        {result.mesSuperacao !== null ? (
          <>
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
            <span>
              <strong className="text-slate-800">Ponto de virada:</strong> No{" "}
              <strong className="text-slate-900">
                mês {result.mesSuperacao}
              </strong>{" "}
              ({formatMonthsAsYearsAndMonths(result.mesSuperacao)}), o saldo
              líquido investido supera o saldo devedor do cenário base,
              permitindo quitar a dívida à vista se desejar.
            </span>
          </>
        ) : (
          <>
            <Info className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
            <span>
              Com os aportes atuais, o saldo líquido investido não ultrapassa o
              saldo devedor base antes do encerramento do contrato.
            </span>
          </>
        )}
      </div>
    </section>
  );
}
