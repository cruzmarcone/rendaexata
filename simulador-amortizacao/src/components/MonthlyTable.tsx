"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp, Table2 } from "lucide-react";
import { MonthlyRow } from "@/lib/finance";
import { formatBRL } from "@/lib/formatters";

interface MonthlyTableProps {
  series: MonthlyRow[];
}

const PAGE_SIZE = 24;

export function MonthlyTable({ series }: MonthlyTableProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [page, setPage] = useState(0);

  const totalPages = Math.ceil(series.length / PAGE_SIZE);
  const safePage = Math.min(page, Math.max(0, totalPages - 1));
  const visibleRows = series.slice(
    safePage * PAGE_SIZE,
    (safePage + 1) * PAGE_SIZE
  );

  return (
    <section
      aria-label="Tabela comparativa mês a mês"
      className="rounded-2xl border border-slate-200/80 bg-white shadow-sm overflow-hidden"
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between px-5 py-4 text-left transition hover:bg-slate-50"
      >
        <div className="flex items-center gap-2.5">
          <Table2 className="h-4 w-4 text-slate-700" />
          <div>
            <span className="block text-sm font-semibold text-slate-900">
              Tabela Comparativa Mês a Mês
            </span>
            <span className="block text-xs text-slate-500">
              {isOpen
                ? "Clique para recolher o detalhamento mensal"
                : `Veja a evolução completa dos ${series.length - 1} meses`}
            </span>
          </div>
        </div>
        {isOpen ? (
          <ChevronUp className="h-5 w-5 text-slate-500" />
        ) : (
          <ChevronDown className="h-5 w-5 text-slate-500" />
        )}
      </button>

      {isOpen ? (
        <div className="border-t border-slate-100">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-xs sm:text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">
                    Mês
                  </th>
                  <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                    Parcela Base
                  </th>
                  <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                    Saldo Base
                  </th>
                  <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                    Parcela c/ Aporte
                  </th>
                  <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                    Saldo Amortizado
                  </th>
                  <th className="px-4 py-3 text-right font-semibold whitespace-nowrap text-emerald-700">
                    Investido Líquido
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white tabular-nums">
                {visibleRows.map((row) => (
                  <tr key={row.mes} className="hover:bg-slate-50/70">
                    <td className="px-4 py-2.5 font-medium text-slate-900 whitespace-nowrap">
                      {row.mes === 0 ? "Hoje (0)" : `Mês ${row.mes}`}
                    </td>
                    <td className="px-4 py-2.5 text-right text-slate-600 whitespace-nowrap">
                      {formatBRL(row.parcelaBase)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-medium text-slate-700 whitespace-nowrap">
                      {formatBRL(row.saldoDevedorBase)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-slate-600 whitespace-nowrap">
                      {formatBRL(row.parcelaAmortizado)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-semibold text-slate-900 whitespace-nowrap">
                      {formatBRL(row.saldoDevedorAmortizado)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-semibold text-emerald-600 whitespace-nowrap">
                      {formatBRL(row.saldoLiquidoInvestido)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 ? (
            <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/60 px-4 py-3 text-xs text-slate-600">
              <span>
                Página {safePage + 1} de {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
                >
                  Anterior
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages - 1}
                  onClick={() =>
                    setPage((p) => Math.min(totalPages - 1, p + 1))
                  }
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
                >
                  Próxima
                </button>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
