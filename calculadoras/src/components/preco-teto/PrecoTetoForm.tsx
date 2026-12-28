"use client";

import React from "react";
import { RotateCcw } from "lucide-react";
import {
  DEFAULT_FII_PRESET,
  DEFAULT_PRECO_TETO_INPUT,
  ModoDividendo,
  PrecoTetoInput,
  TipoAtivo,
} from "@/lib/preco-teto";
import { formatBRL, formatPercent } from "@/lib/formatters";
import { CurrencyInput } from "@/components/CurrencyInput";

interface PrecoTetoFormProps {
  value: PrecoTetoInput;
  onChange: (next: PrecoTetoInput, fieldName: string, optionValue?: string) => void;
}

export function PrecoTetoForm({ value, onChange }: PrecoTetoFormProps) {
  const isAcao = value.tipoAtivo === "ACAO";
  const unidadeLabel = isAcao ? "ações" : "cotas";

  const dividendoAnualEquiv =
    value.modoDividendo === "VALOR"
      ? value.dividendoAnual
      : value.cotacaoAtual * (value.dyEsperado / 100);
  const dyEquiv =
    value.cotacaoAtual > 0
      ? (dividendoAnualEquiv / value.cotacaoAtual) * 100
      : 0;

  const updateField = <K extends keyof PrecoTetoInput>(
    key: K,
    fieldValue: PrecoTetoInput[K],
    optionValue?: string
  ) => {
    onChange({ ...value, [key]: fieldValue }, key, optionValue);
  };

  const handleNumber = (
    key:
      | "dyEsperado"
      | "lpa"
      | "vpa"
      | "dyMinimoBazin"
      | "cotasIniciais"
      | "prazoMeses",
    raw: string,
    min: number,
    max: number
  ) => {
    const parsed = Number(raw.replace(",", "."));
    if (Number.isNaN(parsed)) return;
    updateField(key, Math.min(max, Math.max(min, parsed)));
  };

  const handleTipoAtivo = (tipo: TipoAtivo) => {
    if (tipo === value.tipoAtivo) return;
    const preset = tipo === "FII" ? DEFAULT_FII_PRESET : DEFAULT_PRECO_TETO_INPUT;
    onChange(preset, "tipoAtivo", tipo.toLowerCase());
  };

  const handleModoDividendo = (modo: ModoDividendo) => {
    if (modo === value.modoDividendo) return;
    if (modo === "DY") {
      onChange(
        {
          ...value,
          modoDividendo: "DY",
          dyEsperado: Number(dyEquiv.toFixed(2)),
        },
        "modoDividendo",
        "dy"
      );
    } else {
      onChange(
        {
          ...value,
          modoDividendo: "VALOR",
          dividendoAnual: Number(dividendoAnualEquiv.toFixed(2)),
        },
        "modoDividendo",
        "valor"
      );
    }
  };

  return (
    <section
      aria-label="Parâmetros de preço teto e bola de neve"
      className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-sm"
    >
      <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Dados do Ativo &amp; Aportes
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Avalie o preço teto e projete sua renda passiva
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            onChange(
              isAcao ? DEFAULT_PRECO_TETO_INPUT : DEFAULT_FII_PRESET,
              "reset_defaults",
              "reset"
            )
          }
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
          title="Restaurar exemplo padrão"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Padrão
        </button>
      </div>

      <div className="space-y-5">
        {/* Tipo de ativo */}
        <div>
          <span className="mb-1.5 block text-sm font-medium text-slate-700">
            Tipo de Ativo
          </span>
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
            {(
              [
                { id: "ACAO", label: "Ação" },
                { id: "FII", label: "FII" },
              ] as { id: TipoAtivo; label: string }[]
            ).map((opt) => {
              const active = value.tipoAtivo === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleTipoAtivo(opt.id)}
                  className={`rounded-lg py-2 text-sm font-semibold transition ${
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
          <p className="mt-1.5 text-[11px] text-slate-500">
            Ao alternar, carregamos valores de exemplo para{" "}
            {isAcao ? "Ações (Bazin + Graham)" : "FIIs (Bazin + Magic Number)"}.
          </p>
        </div>

        <hr className="border-slate-100" />

        {/* Preço & Dividendos */}
        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Cotação &amp; Dividendos
          </p>

          <CurrencyInput
            id="cotacaoAtual"
            label={`Cotação Atual (${isAcao ? "por ação" : "por cota"})`}
            value={value.cotacaoAtual}
            onChange={(v) => updateField("cotacaoAtual", v)}
          />

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-slate-700">
                Proventos (12 meses)
              </span>
              <div className="inline-flex rounded-lg bg-slate-100 p-0.5">
                {(
                  [
                    { id: "VALOR", label: "R$/ano" },
                    { id: "DY", label: "DY %" },
                  ] as { id: ModoDividendo; label: string }[]
                ).map((opt) => {
                  const active = value.modoDividendo === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleModoDividendo(opt.id)}
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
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

            {value.modoDividendo === "VALOR" ? (
              <CurrencyInput
                id="dividendoAnual"
                label={`Dividendo Anual Médio (${isAcao ? "por ação" : "por cota"})`}
                value={value.dividendoAnual}
                onChange={(v) => updateField("dividendoAnual", v)}
                helperText={`Equivale a ${formatBRL(dividendoAnualEquiv / 12)}/mês · DY atual de ${formatPercent(dyEquiv)}`}
              />
            ) : (
              <div>
                <label
                  htmlFor="dyEsperado"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Dividend Yield Esperado (% a.a.)
                </label>
                <div className="relative flex items-center">
                  <input
                    id="dyEsperado"
                    type="number"
                    step="0.1"
                    min={0}
                    max={100}
                    value={value.dyEsperado}
                    onChange={(e) =>
                      handleNumber("dyEsperado", e.target.value, 0, 100)
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-3.5 pr-12 text-sm font-semibold text-slate-900 shadow-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15 tabular-nums"
                  />
                  <span className="pointer-events-none absolute right-3.5 text-xs font-medium text-slate-500">
                    % a.a.
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500 tabular-nums">
                  Equivale a {formatBRL(dividendoAnualEquiv)}/ano (
                  {formatBRL(dividendoAnualEquiv / 12)}/mês)
                </p>
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="dyMinimoBazin"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              DY Mínimo Desejado (Bazin)
            </label>
            <div className="relative flex items-center">
              <input
                id="dyMinimoBazin"
                type="number"
                step="0.5"
                min={0.5}
                max={50}
                value={value.dyMinimoBazin}
                onChange={(e) =>
                  handleNumber("dyMinimoBazin", e.target.value, 0.5, 50)
                }
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-3.5 pr-12 text-sm font-semibold text-slate-900 shadow-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15 tabular-nums"
              />
              <span className="pointer-events-none absolute right-3.5 text-xs font-medium text-slate-500">
                % a.a.
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Padrão clássico de Décio Bazin para ações: 6% a.a.
            </p>
          </div>
        </div>

        <hr className="border-slate-100" />

        {/* Graham */}
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Fórmula de Graham (Ações)
          </p>
          {isAcao ? (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="lpa"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  LPA (R$)
                </label>
                <input
                  id="lpa"
                  type="number"
                  step="0.1"
                  min={0}
                  max={10000}
                  value={value.lpa}
                  onChange={(e) => handleNumber("lpa", e.target.value, 0, 10000)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 shadow-sm focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 tabular-nums"
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Lucro por ação
                </p>
              </div>
              <div>
                <label
                  htmlFor="vpa"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  VPA (R$)
                </label>
                <input
                  id="vpa"
                  type="number"
                  step="0.1"
                  min={0}
                  max={10000}
                  value={value.vpa}
                  onChange={(e) => handleNumber("vpa", e.target.value, 0, 10000)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 shadow-sm focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 tabular-nums"
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Valor patrimonial
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-3 text-xs leading-relaxed text-slate-600">
              A fórmula de Graham (<code className="font-mono">√(22,5 × LPA × VPA)</code>)
              se aplica apenas a <strong>Ações</strong>. Para FIIs, avalie o
              Preço Teto Bazin, o P/VP de mercado e o Magic Number.
            </div>
          )}
        </div>

        <hr className="border-slate-100" />

        {/* Bola de Neve */}
        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Simulação Bola de Neve
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="cotasIniciais"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                {isAcao ? "Ações Iniciais" : "Cotas Iniciais"}
              </label>
              <input
                id="cotasIniciais"
                type="number"
                min={0}
                max={1000000}
                value={value.cotasIniciais}
                onChange={(e) =>
                  handleNumber("cotasIniciais", e.target.value, 0, 1000000)
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 shadow-sm focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="prazoMeses"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Prazo (Meses)
              </label>
              <input
                id="prazoMeses"
                type="number"
                min={12}
                max={360}
                value={value.prazoMeses}
                onChange={(e) =>
                  handleNumber("prazoMeses", e.target.value, 12, 360)
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 shadow-sm focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 tabular-nums"
              />
            </div>
          </div>

          <CurrencyInput
            id="aporteMensal"
            label="Aporte Mensal Adicional"
            value={value.aporteMensal}
            onChange={(v) => updateField("aporteMensal", v)}
            helperText={`Todos os proventos recebidos são reinvestidos automaticamente em novas ${unidadeLabel}.`}
          />
        </div>
      </div>
    </section>
  );
}
