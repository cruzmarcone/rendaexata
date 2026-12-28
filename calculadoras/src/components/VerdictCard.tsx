"use client";

import React from "react";
import { Award, CheckCircle2, Info, TrendingUp } from "lucide-react";
import { SimulationInput, SimulationResult } from "@/lib/finance";
import {
  formatBRL,
  formatMonthsAsYearsAndMonths,
  formatPercent,
} from "@/lib/formatters";
import { ResultActions } from "./ResultActions";

interface VerdictCardProps {
  input: SimulationInput;
  result: SimulationResult;
  comImpostoRenda: boolean;
}

export function VerdictCard({ input, result, comImpostoRenda }: VerdictCardProps) {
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

        <span className="text-xs font-medium text-slate-500 tabular-nums">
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
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 tabular-nums">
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
          <p className="mt-2 text-sm text-slate-600 leading-relaxed tabular-nums">
            {isInvestir ? (
              <>
                Comparando o patrimônio líquido final até o término do prazo
                original (reinvestindo na mesma Renda Fixa{" "}
                {comImpostoRenda
                  ? "já descontado o IR regressivo"
                  : "isenta de IR"}{" "}
                as parcelas economizadas ou liberadas após a quitação): no
                cenário Investir você acumula{" "}
                <strong className="text-slate-800">
                  {formatBRL(result.saldoLiquidoInvestidoFinal)}
                </strong>{" "}
                contra{" "}
                <strong className="text-slate-800">
                  {formatBRL(result.patrimonioLiquidoAmortizarFinal)}
                </strong>{" "}
                ao amortizar.
              </>
            ) : (
              <>
                Comparando o patrimônio líquido final até o término do prazo
                original (reinvestindo na mesma Renda Fixa{" "}
                {comImpostoRenda
                  ? "após o IR regressivo"
                  : "isenta de IR"}{" "}
                todas as parcelas economizadas ou liberadas após quitar a
                dívida): ao amortizar você termina com{" "}
                <strong className="text-slate-800">
                  {formatBRL(result.patrimonioLiquidoAmortizarFinal)}
                </strong>{" "}
                líquidos, superando os{" "}
                <strong className="text-slate-800">
                  {formatBRL(result.saldoLiquidoInvestidoFinal)}
                </strong>{" "}
                do cenário Investir (além de economizar{" "}
                <strong className="text-slate-800">
                  {formatBRL(result.economiaJuros)}
                </strong>{" "}
                em juros).
              </>
            )}
          </p>
        </div>
      )}

      <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-white/80 p-3 text-xs text-slate-600 tabular-nums">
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

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/60 pt-3">
        <ResultActions input={input} result={result} />
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
        <span
          className="flex h-4 w-4 items-center justify-center rounded bg-[#0F172A]"
          aria-hidden="true"
        >
          <svg
            className="h-2.5 w-2.5"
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
        <span className="tracking-tight">rendaexata.com.br</span>
        </div>
      </div>
    </section>
  );
}
