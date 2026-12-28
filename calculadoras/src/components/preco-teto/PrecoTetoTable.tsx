"use client";

import React, { useMemo, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { PrecoTetoInput, PrecoTetoResult } from "@/lib/preco-teto";
import { formatBRL, formatInteger } from "@/lib/formatters";

interface PrecoTetoTableProps {
  input: PrecoTetoInput;
  result: PrecoTetoResult;
}

export function PrecoTetoTable({ input, result }: PrecoTetoTableProps) {
  const [expanded, setExpanded] = useState(false);
  const unidade = input.tipoAtivo === "ACAO" ? "Ações" : "Cotas";

  const rows = useMemo(() => {
    const series = result.seriesMensal;
    const picked = series.filter((row, idx) => {
      if (idx === 0 || idx === series.length - 1) return true;
      if (row.mes === result.mesPontoVirada) return true;
      return row.mes % 12 === 0;
    });
    return expanded ? picked : picked.slice(0, 8);
  }, [result.seriesMensal, result.mesPontoVirada, expanded]);

  const totalAnnualRows = useMemo(() => {
    const series = result.seriesMensal;
    return series.filter((row, idx) => {
      if (idx === 0 || idx === series.length - 1) return true;
      if (row.mes === result.mesPontoVirada) return true;
      return row.mes % 12 === 0;
    }).length;
  }, [result.seriesMensal, result.mesPontoVirada]);

  return (
    <section
      aria-label="Tabela anual da bola de neve"
      className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 sm:p-6">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Evolução Anual do Efeito Bola de Neve
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Resumo ano a ano com destaque para o mês do ponto de virada (Magic
            Number)
          </p>
        </div>

        <div className="text-right text-xs text-slate-500 tabular-nums">
          <span>Renda final projetada: </span>
          <strong className="text-emerald-700">
            {formatBRL(result.rendaPassivaMensalFinal)}/mês
          </strong>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[660px] border-collapse text-left text-xs tabular-nums">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-4 py-3 sm:px-5">Período</th>
              <th className="px-3 py-3 text-right">{unidade}</th>
              <th className="px-3 py-3 text-right">Proventos / mês</th>
              <th className="px-3 py-3 text-right">
                {unidade} só c/ proventos
              </th>
              <th className="px-3 py-3 text-right">Total Aportado</th>
              <th className="px-4 py-3 text-right sm:px-5">Patrimônio Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {rows.map((row) => {
              const isTurning = row.mes === result.mesPontoVirada;
              return (
                <tr
                  key={row.mes}
                  className={
                    isTurning ? "bg-emerald-50/60" : "hover:bg-slate-50/70"
                  }
                >
                  <td className="px-4 py-3 font-semibold text-slate-900 sm:px-5">
                    <span>
                      {row.mes === 0 ? "Início" : `Mês ${row.mes}`}
                      {row.mes > 0 && row.mes % 12 === 0
                        ? ` (Ano ${row.mes / 12})`
                        : ""}
                    </span>
                    {isTurning ? (
                      <span className="ml-2 inline-flex rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                        Virada
                      </span>
                    ) : null}
                  </td>
                  <td className="px-3 py-3 text-right font-medium text-slate-900">
                    {formatInteger(row.cotasFimMes)}
                  </td>
                  <td className="px-3 py-3 text-right font-semibold text-emerald-700">
                    {formatBRL(row.dividendosMes)}
                  </td>
                  <td className="px-3 py-3 text-right">
                    {row.novasCotasPorDividendos} / mês
                  </td>
                  <td className="px-3 py-3 text-right">
                    {formatBRL(row.totalAportado)}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-900 sm:px-5">
                    {formatBRL(row.patrimonioTotal)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {totalAnnualRows > 8 ? (
        <div className="border-t border-slate-100 px-5 py-3 text-center">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-slate-900"
          >
            {expanded ? (
              <>
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
                Mostrar menos
              </>
            ) : (
              <>
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
                Ver todos os {totalAnnualRows} marcos
              </>
            )}
          </button>
        </div>
      ) : null}
    </section>
  );
}
