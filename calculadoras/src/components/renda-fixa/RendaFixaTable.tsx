"use client";

import React from "react";
import { RendaFixaSimulationResult } from "@/lib/renda-fixa";
import { formatBRL, formatPercent } from "@/lib/formatters";

interface RendaFixaTableProps {
  result: RendaFixaSimulationResult;
}

export function RendaFixaTable({ result }: RendaFixaTableProps) {
  return (
    <section
      aria-label="Tabela comparativa de renda fixa"
      className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm"
    >
      <div className="border-b border-slate-100 p-5 sm:p-6">
        <h3 className="text-base font-semibold text-slate-900">
          Tabela Comparativa Completa
        </h3>
        <p className="mt-0.5 text-xs text-slate-500">
          Valores estimados descontando IR regressivo, IOF (prazos menores que
          30 dias) e inflação (IPCA). O Saldo Líquido Real é exibido em poder de
          compra de hoje (Dia 0). Convenção: 365 dias corridos / 252 dias úteis
          (mês médio de 30,42 dias, sem feriados) e capitalização diária do % do
          CDI (B3/ANBIMA).
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left text-xs tabular-nums">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-4 py-3 sm:px-5">Título</th>
              <th className="px-3 py-3 text-right">Bruto</th>
              <th className="px-3 py-3 text-right">IOF / IR</th>
              <th className="px-3 py-3 text-right">Líquido Nominal</th>
              <th className="px-3 py-3 text-right">Líquido Real (hoje)</th>
              <th className="px-4 py-3 text-right sm:px-5">Equivalência</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {result.titulos.map((t) => (
              <tr
                key={t.id}
                className={
                  t.isVencedor ? "bg-emerald-50/50" : "hover:bg-slate-50/70"
                }
              >
                <td className="px-4 py-3.5 sm:px-5">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: t.cor }}
                      aria-hidden="true"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-slate-900">
                          {t.nome}
                        </span>
                        {t.isVencedor && !result.empateTecnico ? (
                          <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                            Vencedor
                          </span>
                        ) : null}
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {formatPercent(t.taxaAnualBruta)} a.a. bruto ·{" "}
                        {t.isentoIR ? "Isento IR/IOF" : "Tributado"}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3.5 text-right">
                  <p className="font-semibold text-slate-900">
                    {formatBRL(t.saldoBruto)}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    +{formatBRL(t.rendimentoBruto)}
                  </p>
                </td>
                <td className="px-3 py-3.5 text-right">
                  {t.isentoIR ? (
                    <span className="font-medium text-emerald-700">
                      R$ 0,00
                    </span>
                  ) : (
                    <div>
                      <p className="font-medium text-rose-700">
                        −{formatBRL(t.totalImpostos)}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {t.totalIOF > 0 ? `IOF ${formatBRL(t.totalIOF)} · ` : ""}
                        IR {formatBRL(t.totalIR)}
                      </p>
                    </div>
                  )}
                </td>
                <td className="px-3 py-3.5 text-right">
                  <p className="font-semibold text-slate-900">
                    {formatBRL(t.saldoLiquidoNominal)}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {formatPercent(t.taxaAnualLiquidaEfetiva)} a.a.
                  </p>
                </td>
                <td className="px-3 py-3.5 text-right">
                  <p className="font-bold text-emerald-700">
                    {formatBRL(t.saldoLiquidoReal)}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {formatPercent(t.taxaRealLiquidaAnual)} a.a. real
                  </p>
                </td>
                <td className="px-4 py-3.5 text-right sm:px-5">
                  {t.isentoIR && t.cdbEquivalentePctCdi !== null ? (
                    <div>
                      <p className="font-semibold text-slate-900">
                        {formatPercent(t.cdbEquivalentePctCdi)} CDI
                      </p>
                      <p className="text-[11px] text-slate-500">
                        CDB equivalente
                      </p>
                    </div>
                  ) : t.lciEquivalentePctCdi !== null ? (
                    <div>
                      <p className="font-semibold text-slate-900">
                        {formatPercent(t.lciEquivalentePctCdi)} CDI
                      </p>
                      <p className="text-[11px] text-slate-500">
                        LCI/LCA equiv.
                      </p>
                    </div>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
