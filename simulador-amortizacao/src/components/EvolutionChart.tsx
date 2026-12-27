"use client";

import React, { useMemo } from "react";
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
import { MonthlyRow } from "@/lib/finance";
import { formatBRL, formatBRLCompact } from "@/lib/formatters";

interface EvolutionChartProps {
  series: MonthlyRow[];
}

interface ChartPoint {
  mes: number;
  label: string;
  saldoDevedorBase: number;
  saldoDevedorAmortizado: number;
  saldoLiquidoInvestido: number;
}

export function EvolutionChart({ series }: EvolutionChartProps) {
  const chartData = useMemo<ChartPoint[]>(() => {
    const totalMonths = series.length - 1;
    const step = totalMonths > 120 ? 12 : totalMonths > 48 ? 6 : 3;

    const points: ChartPoint[] = [];
    for (let i = 0; i < series.length; i++) {
      const isLast = i === series.length - 1;
      if (i === 0 || i % step === 0 || isLast) {
        const row = series[i];
        const years = (row.mes / 12).toFixed(row.mes % 12 === 0 ? 0 : 1);
        points.push({
          mes: row.mes,
          label: row.mes === 0 ? "Hoje" : `Ano ${years}`,
          saldoDevedorBase: Math.round(row.saldoDevedorBase),
          saldoDevedorAmortizado: Math.round(row.saldoDevedorAmortizado),
          saldoLiquidoInvestido: Math.round(row.saldoLiquidoInvestido),
        });
      }
    }
    return points;
  }, [series]);

  return (
    <section
      aria-label="Gráfico de evolução ao longo dos anos"
      className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-sm"
    >
      <div className="mb-4">
        <h3 className="text-base font-semibold text-slate-900">
          Evolução do Saldo Devedor vs Patrimônio Investido
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Comparativo ao longo dos anos considerando taxas compostas equivalentes
        </p>
      </div>

      <div className="h-[320px] sm:h-[360px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 10, right: 12, left: 4, bottom: 8 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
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
            />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null;
                const point = payload[0].payload as ChartPoint;
                return (
                  <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-lg text-xs">
                    <p className="font-semibold text-slate-900 mb-2">
                      {point.label} (Mês {point.mes})
                    </p>
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-4">
                        <span className="flex items-center gap-1.5 text-slate-600">
                          <span className="h-2 w-2 rounded-full bg-slate-400" />
                          Saldo Base:
                        </span>
                        <span className="font-semibold text-slate-900">
                          {formatBRL(point.saldoDevedorBase)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="flex items-center gap-1.5 text-slate-600">
                          <span className="h-2 w-2 rounded-full bg-slate-900" />
                          Saldo Amortizado:
                        </span>
                        <span className="font-semibold text-slate-900">
                          {formatBRL(point.saldoDevedorAmortizado)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="flex items-center gap-1.5 text-slate-600">
                          <span className="h-2 w-2 rounded-full bg-emerald-600" />
                          Saldo Investido Líquido:
                        </span>
                        <span className="font-semibold text-emerald-600">
                          {formatBRL(point.saldoLiquidoInvestido)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              }}
            />
            <Legend
              wrapperStyle={{ fontSize: "12px", paddingTop: "12px" }}
              iconType="circle"
            />
            <Line
              type="monotone"
              dataKey="saldoDevedorBase"
              name="Saldo Devedor (Base)"
              stroke="#94A3B8"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
              activeDot={{ r: 5 }}
            />
            <Line
              type="monotone"
              dataKey="saldoDevedorAmortizado"
              name="Saldo Devedor (Amortizado)"
              stroke="#0F172A"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 5 }}
            />
            <Line
              type="monotone"
              dataKey="saldoLiquidoInvestido"
              name="Saldo Líquido Investido"
              stroke="#059669"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
