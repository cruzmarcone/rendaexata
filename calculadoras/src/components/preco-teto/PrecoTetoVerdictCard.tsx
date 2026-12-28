"use client";

import React from "react";
import { AlertTriangle, CheckCircle2, Sparkles, TrendingUp } from "lucide-react";
import { PrecoTetoInput, PrecoTetoResult } from "@/lib/preco-teto";
import {
  buildPrecoTetoCsv,
  buildPrecoTetoSummary,
} from "@/lib/preco-teto-summary";
import {
  formatBRL,
  formatInteger,
  formatMonthsAsYearsAndMonths,
  formatPercent,
} from "@/lib/formatters";
import { ResultActionButtons } from "@/components/shared/ResultActionButtons";

interface PrecoTetoVerdictCardProps {
  input: PrecoTetoInput;
  result: PrecoTetoResult;
}

export function PrecoTetoVerdictCard({
  input,
  result,
}: PrecoTetoVerdictCardProps) {
  const isAcao = input.tipoAtivo === "ACAO";
  const unidade = isAcao ? "ações" : "cotas";
  const unidadeSing = isAcao ? "ação" : "cota";
  const hasMargin = result.statusBazin === "COM_MARGEM";
  const unavailable = result.statusBazin === "INDISPONIVEL";

  const accentClasses = hasMargin
    ? "border-emerald-200 bg-gradient-to-br from-emerald-50/90 via-white to-white"
    : "border-amber-200 bg-gradient-to-br from-amber-50/70 via-white to-white";

  const pillClasses = hasMargin
    ? "bg-emerald-600 text-white"
    : unavailable
    ? "bg-slate-600 text-white"
    : "bg-amber-600 text-white";

  return (
    <section
      aria-label="Resumo do preço teto e ponto de virada"
      className={`rounded-2xl border p-5 sm:p-6 shadow-sm ${accentClasses}`}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${pillClasses}`}
        >
          {hasMargin ? (
            <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {unavailable
            ? "Informe dividendos e DY"
            : hasMargin
            ? "Abaixo do Preço Teto Bazin"
            : "Acima do Preço Teto Bazin"}
        </span>

        <span className="text-xs font-medium text-slate-500 tabular-nums">
          DY Atual:{" "}
          <strong className="text-slate-700">
            {formatPercent(result.dyAtualPercent)} a.a.
          </strong>{" "}
          ({formatBRL(result.dividendoMensalPorCota)}/{unidadeSing} por mês)
        </span>
      </div>

      {unavailable ? (
        <div>
          <h3 className="text-xl font-bold text-slate-900 sm:text-2xl">
            Preencha a cotação e os dividendos esperados
          </h3>
          <p className="mt-1.5 text-sm text-slate-600">
            Com cotação atual, dividendo anual (ou DY) e DY mínimo desejado,
            calculamos o preço teto Bazin e o ponto de virada da bola de neve.
          </p>
        </div>
      ) : (
        <div>
          <h3 className="text-xl font-bold text-slate-900 sm:text-2xl tabular-nums">
            Preço Teto Bazin de{" "}
            <span
              className={
                hasMargin
                  ? "text-emerald-700"
                  : "text-slate-900 underline decoration-amber-500 decoration-2 underline-offset-4"
              }
            >
              {formatBRL(result.precoTetoBazin ?? 0)}
            </span>{" "}
            <span className="text-base font-semibold text-slate-600">
              (margem: {(result.margemSegurancaBazin ?? 0) >= 0 ? "+" : ""}
              {formatPercent(result.margemSegurancaBazin ?? 0)})
            </span>
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 tabular-nums">
            {hasMargin ? (
              <>
                A cotação atual ({formatBRL(input.cotacaoAtual)}) está abaixo do
                teto necessário para entregar{" "}
                <strong className="text-slate-800">
                  {formatPercent(input.dyMinimoBazin)} a.a.
                </strong>{" "}
                de Dividend Yield
              </>
            ) : (
              <>
                A cotação atual ({formatBRL(input.cotacaoAtual)}) supera o preço
                teto calculado para obter{" "}
                <strong className="text-slate-800">
                  {formatPercent(input.dyMinimoBazin)} a.a.
                </strong>{" "}
                de Dividend Yield
              </>
            )}
            {isAcao && result.precoJustoGraham !== null ? (
              <>
                . Pelo método de <strong>Graham</strong>, o preço justo é{" "}
                <strong className="text-slate-900">
                  {formatBRL(result.precoJustoGraham)}
                </strong>{" "}
                (margem: {(result.margemSegurancaGraham ?? 0) >= 0 ? "+" : ""}
                {formatPercent(result.margemSegurancaGraham ?? 0)}).
              </>
            ) : (
              "."
            )}
          </p>
        </div>
      )}

      <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-white/80 p-3 text-xs text-slate-600 tabular-nums">
        {result.mesPontoVirada === 0 ? (
          <>
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <span>
              <strong className="text-slate-800">Bola de Neve ativa!</strong>{" "}
              Sua posição inicial de{" "}
              <strong>
                {formatInteger(result.cotasIniciaisEfetivas)} {unidade}
              </strong>{" "}
              já supera o Magic Number ({formatInteger(result.magicNumber ?? 0)}{" "}
              {unidade}) e gera{" "}
              <strong>{formatBRL(result.rendaPassivaMensalInicial)}/mês</strong>{" "}
              em dividendos — suficiente para comprar ao menos 1 nova{" "}
              {unidadeSing} sozinha todo mês.
            </span>
          </>
        ) : result.mesPontoVirada !== null ? (
          <>
            <Sparkles
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <span>
              <strong className="text-slate-800">
                Ponto de virada (Magic Number):
              </strong>{" "}
              No{" "}
              <strong className="text-slate-900">
                mês {result.mesPontoVirada}
              </strong>{" "}
              ({formatMonthsAsYearsAndMonths(result.mesPontoVirada)}), seus
              dividendos mensais passam a comprar{" "}
              <strong>1 nova {unidadeSing} sozinhos</strong> (sem depender de
              aportes), ao atingir{" "}
              <strong>{formatInteger(result.magicNumber ?? 0)} {unidade}</strong>
              {!result.pontoViradaDentroDoPrazo
                ? ` (além da janela de ${input.prazoMeses} meses do gráfico)`
                : ""}
              .
            </span>
          </>
        ) : (
          <>
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
              aria-hidden="true"
            />
            <span>
              Com os parâmetros atuais, os dividendos mensais não atingem o
              valor de 1 {unidadeSing} em até 50 anos. Aumente o aporte mensal ou
              revise os proventos informados.
            </span>
          </>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/60 pt-3">
        <ResultActionButtons
          toolName="preco_teto"
          getSummaryText={() => buildPrecoTetoSummary(input, result)}
          getCsvContent={() => buildPrecoTetoCsv(result)}
          filenamePrefix="preco-teto-bola-de-neve-rendaexata"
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
