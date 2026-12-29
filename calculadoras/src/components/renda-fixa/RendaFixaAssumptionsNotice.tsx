"use client";

import React from "react";
import { ChevronDown, ShieldCheck } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { RENDA_FIXA_LIMITATIONS } from "@/lib/renda-fixa-summary";

const INCLUDED = [
  "Conversão composta de taxas (mês, 252 d.u. B3/ANBIMA para % do CDI e 365 d.c., sem feriados)",
  "Tabela regressiva do IR (22,5% a 15%) aplicada por tranche de aporte",
  "Tabela regressiva do IOF (Decreto nº 6.306/2007) para resgates abaixo de 30 dias",
  "Desconto da inflação (IPCA / equação de Fisher) e equivalência CDB ↔ LCI/LCA por bissecção com aportes",
];

export function RendaFixaAssumptionsNotice() {
  return (
    <aside
      aria-label="Antes de ler o resultado"
      className="rounded-2xl border border-amber-200/80 bg-amber-50/60 p-4 sm:p-5 text-sm text-slate-700"
    >
      <div className="flex items-start gap-3">
        <ShieldCheck
          className="mt-0.5 h-5 w-5 shrink-0 text-amber-600"
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <p className="leading-relaxed">
            <strong className="font-semibold text-slate-900">
              Resultado educativo, não recomendação de investimento.
            </strong>{" "}
            Avalie também liquidez, risco do emissor e limites do{" "}
            <strong>FGC</strong> antes de aplicar.
          </p>

          <details
            className="group mt-2"
            onToggle={(e) => {
              if ((e.currentTarget as HTMLDetailsElement).open) {
                trackEvent("assumptions_open", { tool_name: "renda_fixa" });
              }
            }}
          >
            <summary className="inline-flex cursor-pointer list-none items-center gap-1 text-xs font-semibold text-amber-800 hover:text-amber-900 [&::-webkit-details-marker]:hidden">
              O que entra e o que fica de fora do cálculo
              <ChevronDown
                className="h-3.5 w-3.5 transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>

            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  Entra no cálculo
                </p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-600">
                  {INCLUDED.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-800">
                  Fica de fora
                </p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-600">
                  {RENDA_FIXA_LIMITATIONS.map((item) => (
                    <li key={item} className="first-letter:uppercase">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-600">
              Para ver as fórmulas aplicadas e exemplos numéricos, acesse{" "}
              <a
                href="#como-calculamos"
                className="font-semibold text-emerald-700 underline underline-offset-2 hover:text-emerald-800"
              >
                como calculamos
              </a>
              .
            </p>
          </details>
        </div>
      </div>
    </aside>
  );
}
