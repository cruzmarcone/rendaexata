"use client";

import React, { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PrecoTetoInput, PrecoTetoResult } from "@/lib/preco-teto";
import { formatBRL, formatBRLCompact, formatInteger } from "@/lib/formatters";

interface PrecoTetoChartProps {
  input: PrecoTetoInput;
  result: PrecoTetoResult;
}

type ChartMode = "RENDA" | "PATRIMONIO";

interface ChartPoint {
  mes: number;
  label: string;
  dividendosMes: number;
  patrimonioTotal: number;
  totalAportado: number;
  cotasFimMes: number;
}

export function PrecoTetoChart({ input, result }: PrecoTetoChartProps) {
  const [mode, setMode] = useState<ChartMode>("RENDA");
  const unidade = input.tipoAtivo === "ACAO" ? "ações" : "cotas";

  const chartData = useMemo<ChartPoint[]>(() => {
    const series = result.seriesMensal;
    const totalMonths = series.length - 1;
    const step = totalMonths > 180 ? 12 : totalMonths > 72 ? 6 : totalMonths > 36 ? 3 : 1;

    const points: ChartPoint[] = [];
    for (let i = 0; i < series.length; i++) {
      const isLast = i === series.length - 1;
      const isTurning = result.mesPontoVirada === series[i].mes;
      if (i === 0 || i % step === 0 || isLast || isTurning) {
        const row = series[i];
        const years = (row.mes / 12).toFixed(row.mes % 12 === 0 ? 0 : 1);
        points.push({
          mes: row.mes,
          label: row.mes === 0 ? "Hoje" : `Ano ${years}`,
          dividendosMes:
            Math.round(
              (row.mes === 0
                ? result.rendaPassivaMensalInicial
                : row.dividendosMes) * 100
            ) / 100,
          patrimonioTotal: Math.round(row.patrimonioTotal),
          totalAportado: Math.round(row.totalAportado),
          cotasFimMes: row.cotasFimMes,
        });
      }
    }
    return points;
  }, [result.seriesMensal, result.mesPontoVirada, result.rendaPassivaMensalInicial]);

  return (
    <section
      aria-label="Gráfico de evolução da renda passiva mensal e patrimônio"
      className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-sm"
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            {mode === "RENDA"
              ? "Evolução da Renda Passiva Mensal (Bola de Neve)"
              : "Patrimônio Acumulado vs. Total Aportado"}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            {mode === "RENDA"
              ? "A linha tracejada marca o valor de 1 nova cota/ação (Magic Number)"
              : "Efeito dos juros compostos ao reinvestir todos os dividendos"}
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-slate-100 p-1">
          {(
            [
              { id: "RENDA", label: "Renda Mensal" },
              { id: "PATRIMONIO", label: "Patrimônio" },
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
          <AreaChart
            data={chartData}
            margin={{ top: 14, right: 16, left: 4, bottom: 8 }}
          >
            <defs>
              <linearGradient id="emeraldFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#059669" stopOpacity={0.28} />
                <stop offset="95%" stopColor="#059669" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="navyFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0F172A" stopOpacity={0.14} />
                <stop offset="95%" stopColor="#0F172A" stopOpacity={0.01} />
              </linearGradient>
            </defs>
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
              tickFormatter={(val: number) =>
                mode === "RENDA" ? formatBRLCompact(val) : formatBRLCompact(val)
              }
              tick={{ fontSize: 12, fill: "#64748B" }}
              tickLine={false}
              axisLine={false}
              width={72}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null;
                const pt = payload[0].payload as ChartPoint;
                return (
                  <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs shadow-lg">
                    <p className="mb-2 font-semibold text-slate-900">
                      {pt.label} (Mês {pt.mes}) · {formatInteger(pt.cotasFimMes)}{" "}
                      {unidade}
                    </p>
                    <div className="space-y-1.5 tabular-nums">
                      {mode === "RENDA" ? (
                        <>
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-slate-600">
                              Dividendos/mês:
                            </span>
                            <span className="font-semibold text-emerald-700">
                              {formatBRL(pt.dividendosMes)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-slate-600">
                              Meta (1 cota):
                            </span>
                            <span className="font-semibold text-slate-900">
                              {formatBRL(input.cotacaoAtual)}
                            </span>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-slate-600">
                              Patrimônio total:
                            </span>
                            <span className="font-semibold text-emerald-700">
                              {formatBRL(pt.patrimonioTotal)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-slate-600">
                              Total aportado:
                            </span>
                            <span className="font-semibold text-slate-900">
                              {formatBRL(pt.totalAportado)}
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                );
              }}
            />
            <Legend
              wrapperStyle={{ fontSize: "12px", paddingTop: "12px" }}
              iconType="circle"
            />
            {mode === "RENDA" && input.cotacaoAtual > 0 ? (
              <ReferenceLine
                y={input.cotacaoAtual}
                stroke="#0F172A"
                strokeDasharray="6 4"
                strokeWidth={1.5}
                label={{
                  value: `1 ${input.tipoAtivo === "ACAO" ? "ação" : "cota"} (${formatBRL(input.cotacaoAtual)})`,
                  position: "insideTopRight",
                  fill: "#0F172A",
                  fontSize: 11,
                  fontWeight: 600,
                }}
              />
            ) : null}

            {mode === "RENDA" ? (
              <Area
                type="monotone"
                dataKey="dividendosMes"
                name="Renda Passiva Mensal"
                stroke="#059669"
                strokeWidth={2.5}
                fill="url(#emeraldFill)"
                activeDot={{ r: 5 }}
              />
            ) : (
              <>
                <Area
                  type="monotone"
                  dataKey="patrimonioTotal"
                  name="Patrimônio Total (com reinvestimento)"
                  stroke="#059669"
                  strokeWidth={2.5}
                  fill="url(#emeraldFill)"
                  activeDot={{ r: 5 }}
                />
                <Area
                  type="monotone"
                  dataKey="totalAportado"
                  name="Total Aportado do Bolso"
                  stroke="#0F172A"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  fill="url(#navyFill)"
                  activeDot={{ r: 4 }}
                />
              </>
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
