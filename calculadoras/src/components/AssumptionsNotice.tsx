"use client";

import React from "react";
import { ChevronDown, ShieldCheck } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { SIMULATION_LIMITATIONS } from "@/lib/summary";

const INCLUDED = [
  "Juros compostos com taxa anual convertida para mensal equivalente",
  "Tabela SAC ou Price, reduzindo prazo ou parcela",
  "IR regressivo calculado separadamente para cada aporte (ou isenção)",
  "Mesmo desembolso mensal nos dois cenários, com a sobra reinvestida",
];

export function AssumptionsNotice() {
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
              Resultado educativo, não recomendação financeira.
            </strong>{" "}
            Informe a <strong>taxa efetiva de juros</strong> do contrato e
            avalie à parte seguros, tarifas e indexadores antes de decidir.
          </p>

          <details
            className="group mt-2"
            onToggle={(e) => {
              if ((e.currentTarget as HTMLDetailsElement).open) {
                trackEvent("assumptions_open");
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
                  {SIMULATION_LIMITATIONS.map((item) => (
                    <li key={item} className="first-letter:uppercase">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-600">
              Atenção ao <strong>CET</strong>: ele inclui tarifas iniciais já
              pagas, tarifa mensal fixa e seguro DFI, que não caem
              proporcionalmente ao amortizar. Prefira informar a{" "}
              <strong>taxa efetiva de juros</strong> do contrato (apenas juros e
              seguro MIP acompanham o saldo devedor).{" "}
              <a
                href="#como-calculamos"
                className="font-semibold text-emerald-700 underline underline-offset-2 hover:text-emerald-800"
              >
                Veja como calculamos
              </a>
            </p>
          </details>
        </div>
      </div>
    </aside>
  );
}
