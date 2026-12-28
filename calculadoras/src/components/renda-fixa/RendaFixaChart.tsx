"use client";

import React, { useMemo, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { RendaFixaSimulationResult, TituloId } from "@/lib/renda-fixa";
import { formatBRL, formatBRLCompact } from "@/lib/formatters";

interface RendaFixaChartProps {
  result: RendaFixaSimulationResult;
}

type ChartMode = "REAL" | "NOMINAL";

export function RendaFixaChart({ result }: RendaFixaChartProps) {
  const [mode, setMode] = useState<ChartMode>("REAL");

  const chartData = useMemo(() => {
    return result.seriesEvolucao.map((pt) => {
      const row: Record<string, string | number> = {
        label: pt.label,
        dia: pt.dia,
      };
      for (const t of result.titulos) {
        const val = pt.valores[t.id];
        row[t.id] = mode === "REAL" ? val.liquidoReal : val.liquidoNominal;
      }
      return row;
    });
  }, [result.seriesEvolucao, result.titulos, mode]);

  return (
    <section
      aria-label="Gráfico comparativo de evolução na renda fixa"
      className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-sm"
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Evolução Comparada dos Títulos
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            {mode === "REAL"
              ? "Poder de compra líquido já descontando IR, IOF e inflação (IPCA)"
              : "Valor líquido nominal em reais já descontando IR e IOF"}
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-slate-100 p-1">
          {(
            [
              { id: "REAL", label: "Líquido Real (IPCA)" },
              { id: "NOMINAL", label: "Líquido Nominal" },
            ] as { id: ChartMode; label: string }[]
          ).map((opt) => {
            const active = mode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMode(opt.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="h-[320px] w-full sm:h-[360px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 10, right: 12, left: 4, bottom: 8 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#E2E8F0"
              vertical={false}
            />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 12, fill: "#64748B" }}
              tickLine={false}
              axisLine={{ stroke: "#CBD5E1" }}
              minTickGap={24}
            />
            <YAxis
              tickFormatter={(val: number) => formatBRLCompact(val)}
              tick={{ fontSize: 12, fill: "#64748B" }}
              tickLine={false}
              axisLine={false}
              width={72}
              domain={["auto", "auto"]}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null;
                const row = payload[0].payload as Record<
                  string,
                  string | number
                >;
                return (
                  <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs shadow-lg">
                    <p className="mb-2 font-semibold text-slate-900">
                      {row.label} ({row.dia} dias)
                    </p>
                    <div className="space-y-1.5">
                      {result.titulos.map((t) => (
                        <div
                          key={t.id}
                          className="flex items-center justify-between gap-4"
                        >
                          <span className="flex items-center gap-1.5 text-slate-600">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: t.cor }}
                            />
                            {t.nome}:
                          </span>
                          <span className="font-semibold text-slate-900 tabular-nums">
                            {formatBRL(Number(row[t.id as TituloId] ?? 0))}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              }}
            />
            <Legend
              wrapperStyle={{ fontSize: "12px", paddingTop: "12px" }}
              iconType="circle"
            />
            {result.titulos.map((t) => (
              <Line
                key={t.id}
                type="monotone"
                dataKey={t.id}
                name={t.nome}
                stroke={t.cor}
                strokeWidth={t.isVencedor ? 3 : 2}
                dot={false}
                activeDot={{ r: 5 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
