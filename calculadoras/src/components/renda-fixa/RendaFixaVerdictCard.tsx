"use client";

import React from "react";
import { Award, Scale, ShieldCheck, TrendingUp } from "lucide-react";
import { RendaFixaInput, RendaFixaSimulationResult } from "@/lib/renda-fixa";
import {
  buildRendaFixaCsv,
  buildRendaFixaSummary,
} from "@/lib/renda-fixa-summary";
import { formatBRL, formatDaysLabel, formatPercent } from "@/lib/formatters";
import { ResultActionButtons } from "@/components/shared/ResultActionButtons";

interface RendaFixaVerdictCardProps {
  input: RendaFixaInput;
  result: RendaFixaSimulationResult;
}

export function RendaFixaVerdictCard({
  input,
  result,
}: RendaFixaVerdictCardProps) {
  const { vencedor, segundoColocado, destaqueEquivalencia } = result;

  return (
    <section
      aria-label="Título vencedor da comparação"
      className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/90 via-white to-white p-5 sm:p-6 shadow-sm"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold text-white">
          <Award className="h-3.5 w-3.5" aria-hidden="true" />
          {result.empateTecnico
            ? "Empate técnico"
            : `Vencedor: ${vencedor.nome}`}
        </span>

        <span className="text-xs font-medium text-slate-500 tabular-nums">
          Prazo:{" "}
          <strong className="text-slate-700">
            {formatDaysLabel(result.diasCorridos)} corridos
          </strong>{" "}
          (~{formatDaysLabel(result.diasUteis)} úteis) · IPCA acumulado:{" "}
          <strong className="text-slate-700">
            {formatPercent(result.inflacaoAcumuladaPct)}
          </strong>
        </span>
      </div>

      {result.empateTecnico ? (
        <div>
          <h3 className="text-xl font-bold text-slate-900 sm:text-2xl">
            Empate técnico no saldo líquido real
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            As opções analisadas terminam com praticamente o mesmo poder de
            compra ao final de {formatDaysLabel(result.diasCorridos)}. Avalie
            liquidez, risco de crédito e cobertura do FGC para desempatar.
          </p>
        </div>
      ) : (
        <div>
          <h3 className="text-xl font-bold text-slate-900 sm:text-2xl tabular-nums">
            <span className="text-emerald-700">{vencedor.nome}</span> entrega{" "}
            <span className="underline decoration-emerald-500 decoration-2 underline-offset-4">
              {formatBRL(result.diferencaRealParaSegundo)}
            </span>{" "}
            a mais em valor real
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 tabular-nums">
            Descontando{" "}
            {vencedor.isentoIR
              ? "a inflação (título isento de IR e IOF)"
              : "IOF, IR regressivo e inflação (IPCA)"}
            , {vencedor.nome} fecha o período com{" "}
            <strong className="text-slate-900">
              {formatBRL(vencedor.saldoLiquidoReal)}
            </strong>{" "}
            em poder de compra de hoje ({formatBRL(vencedor.saldoLiquidoNominal)}{" "}
            nominal)
            {segundoColocado ? (
              <>
                , contra{" "}
                <strong className="text-slate-800">
                  {formatBRL(segundoColocado.saldoLiquidoReal)}
                </strong>{" "}
                do 2º colocado ({segundoColocado.nome})
              </>
            ) : null}
            .
          </p>
        </div>
      )}

      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
        <div className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-white/80 p-3 text-xs text-slate-600 tabular-nums">
          <Scale
            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
            aria-hidden="true"
          />
          <span>
            <strong className="text-slate-800">
              Taxa equivalente{input.aporteMensal > 0 ? " (com aportes)" : ""}:
            </strong>{" "}
            {destaqueEquivalencia.tipo === "CDB_PARA_EMPATE_ISENTO" ? (
              <>
                Para empatar com{" "}
                <strong>{destaqueEquivalencia.tituloReferenciaNome}</strong> (
                {destaqueEquivalencia.tituloReferenciaTaxaLabel}), um CDB
                precisa render{" "}
                <strong className="text-emerald-700">
                  {formatPercent(destaqueEquivalencia.equivalentePctCdi)} do CDI
                </strong>{" "}
                ({formatPercent(destaqueEquivalencia.equivalenteAnualPct)} a.a.
                {input.aporteMensal > 0 ? ", considerando cada aporte" : ""}).
              </>
            ) : (
              <>
                Para empatar com{" "}
                <strong>{destaqueEquivalencia.tituloReferenciaNome}</strong> (
                {destaqueEquivalencia.tituloReferenciaTaxaLabel}), uma LCI/LCA
                isenta precisa render{" "}
                <strong className="text-emerald-700">
                  {formatPercent(destaqueEquivalencia.equivalentePctCdi)} do CDI
                </strong>{" "}
                ({formatPercent(destaqueEquivalencia.equivalenteAnualPct)} a.a.
                {input.aporteMensal > 0 ? ", considerando cada aporte" : ""}).
              </>
            )}
          </span>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-white/80 p-3 text-xs text-slate-600 tabular-nums">
          {vencedor.taxaRealLiquidaAnual >= 0 ? (
            <TrendingUp
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
          ) : (
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
              aria-hidden="true"
            />
          )}
          <span>
            <strong className="text-slate-800">
              Ganho real na data do resgate:
            </strong>{" "}
            <strong
              className={
                vencedor.ganhoRealAcimaIPCA >= 0
                  ? "text-emerald-700"
                  : "text-amber-700"
              }
            >
              {vencedor.ganhoRealAcimaIPCA >= 0 ? "+" : ""}
              {formatBRL(vencedor.ganhoRealAcimaIPCA)}
            </strong>{" "}
            acima dos aportes corrigidos pelo IPCA (
            {formatPercent(vencedor.taxaRealLiquidaAnual)} a.a. real via equação
            de Fisher).
          </span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/60 pt-3">
        <ResultActionButtons
          toolName="renda_fixa"
          getSummaryText={() => buildRendaFixaSummary(input, result)}
          getCsvContent={() => buildRendaFixaCsv(result)}
          filenamePrefix="comparador-renda-fixa-rendaexata"
        />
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
