import React from "react";
import {
  annualToBusinessDailyRate,
  annualToCalendarDailyRate,
  annualToMonthlyRate,
  calculateEquivalentCdbForExempt,
  calculateRealRatePercent,
  cdiPercentToAnnualRatePercent,
  getIOFRate,
  getRegressiveIRRate,
} from "@/lib/renda-fixa";
import { formatPercent } from "@/lib/formatters";
import { RENDA_FIXA_LIMITATIONS } from "@/lib/renda-fixa-summary";

const EX_CDI = 13.25;
const EX_IPCA = 4.5;
const EX_MENSAL = annualToMonthlyRate(EX_CDI);
const EX_DIARIA_UTIL = annualToBusinessDailyRate(EX_CDI);
const EX_DIARIA_CORRIDA = annualToCalendarDailyRate(EX_CDI);

const EX_EQ_90 = [90, 270, 540, 730].map((days) => {
  const eq = calculateEquivalentCdbForExempt({
    exemptAnnualRatePercent: cdiPercentToAnnualRatePercent(EX_CDI, 90),
    cdiAnnualPercent: EX_CDI,
    days,
  });
  return {
    days,
    ir: getRegressiveIRRate(days) * 100,
    iof: getIOFRate(days) * 100,
    pctCdi: eq.percentOfCdi,
    annualPct: eq.annualRatePercent,
  };
});

const EX_REAL_110_CDB = calculateRealRatePercent(
  cdiPercentToAnnualRatePercent(EX_CDI, 110) * (1 - 0.15),
  EX_IPCA
);

function Step({
  n,
  title,
  children,
}: {
  n: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <article className="rounded-xl border border-slate-100 bg-slate-50/70 p-5">
      <div className="flex items-center gap-2.5">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700 tabular-nums">
          {n}
        </span>
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      </div>
      <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-600">
        {children}
      </div>
    </article>
  );
}

function Formula({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-lg bg-white px-3 py-2 font-mono text-xs text-slate-800 ring-1 ring-slate-200">
      {children}
    </p>
  );
}

export function RendaFixaMethodology() {
  return (
    <section
      id="como-calculamos"
      aria-labelledby="como-calculamos-heading"
      className="mt-12 scroll-mt-6 rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm"
    >
      <div className="max-w-3xl">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
            Transparência
          </span>
          <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
            Regras tributárias (IR regressivo e IOF) revisadas em 2026
          </span>
        </div>
        <h2
          id="como-calculamos-heading"
          className="mt-1.5 text-xl font-bold text-slate-900 sm:text-2xl"
        >
          Como calculamos a rentabilidade real na Renda Fixa
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Todos os cálculos acontecem no seu navegador com juros compostos e
          exatamente as fórmulas abaixo.{" "}
          <a
            href="/sobre/"
            className="font-medium text-emerald-700 underline underline-offset-2 hover:text-emerald-800"
          >
            Transparência editorial e sobre o projeto
          </a>
          .
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Step n={1} title="Conversão de taxas e capitalização B3/ANBIMA do CDI">
          <Formula>r_mês = (1 + r_ano)^(1/12) − 1 · r_du = (1 + r_ano)^(1/252) − 1</Formula>
          <Formula>r_%CDI = (1 + r_du_CDI × %/100)^252 − 1</Formula>
          <p className="tabular-nums">
            Para um CDI de {formatPercent(EX_CDI)} a.a., a taxa equivalente é{" "}
            <strong className="text-slate-800">
              {formatPercent(EX_MENSAL * 100, 4)} a.m.
            </strong>
            ,{" "}
            <strong className="text-slate-800">
              {formatPercent(EX_DIARIA_UTIL * 100, 5)} por dia útil
            </strong>{" "}
            (252 d.u./ano) e{" "}
            <strong className="text-slate-800">
              {formatPercent(EX_DIARIA_CORRIDA * 100, 5)} por dia corrido
            </strong>{" "}
            (365 d.c./ano). O percentual do CDI incide sobre a taxa diária útil
            (convenção B3/ANBIMA). Em prazos em meses usamos ano médio de 365
            dias (30,42 dias/mês, sem calendário de feriados).
          </p>
        </Step>

        <Step n={2} title="Ordem de cobrança: IOF e IR regressivo">
          <Formula>IOF = rendimento × alíquota_IOF(&lt; 30 dias)</Formula>
          <Formula>IR = (rendimento − IOF) × alíquota_IR(dias)</Formula>
          <p>
            Em títulos tributados (CDB, LC, RDB, Tesouro Direto), o IOF incide
            primeiro nos primeiros 29 dias corridos (de{" "}
            <strong>96% no dia 1</strong> até <strong>3% no dia 29</strong>,
            zerando no dia 30). Depois, o IR regressivo incide sobre o lucro
            restante: 22,5% (até 180 dias), 20% (181 a 360), 17,5% (361 a 720) e
            15% (acima de 720 dias).
          </p>
        </Step>

        <Step n={3} title="Taxa equivalente: CDB vs. LCI/LCA (com aportes)">
          <Formula>Saldo_CDB líquido(r*) = Saldo_LCI/LCA líquido</Formula>
          <p className="tabular-nums">
            Quando há aportes mensais, resolvemos a taxa de equilíbrio{" "}
            <strong>r*</strong> por bissecção usando o mesmo motor de tranches
            (cada depósito com seu prazo próprio de IR e IOF). Para aporte único
            de uma <strong>LCI/LCA de 90% do CDI</strong> (CDI em{" "}
            {formatPercent(EX_CDI)} a.a.):
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[20rem] text-xs tabular-nums">
              <thead>
                <tr className="text-left text-slate-500">
                  <th className="py-1 pr-2 font-medium">Prazo</th>
                  <th className="py-1 pr-2 font-medium">IR</th>
                  <th className="py-1 pr-2 font-medium">CDB (% CDI)</th>
                  <th className="py-1 font-medium">CDB (% a.a.)</th>
                </tr>
              </thead>
              <tbody className="text-slate-700">
                {EX_EQ_90.map((row) => (
                  <tr
                    key={row.days}
                    className="border-t border-slate-200/70"
                  >
                    <td className="py-1 pr-2">{row.days} dias</td>
                    <td className="py-1 pr-2">{formatPercent(row.ir, 1)}</td>
                    <td className="py-1 pr-2 font-semibold text-emerald-700">
                      {formatPercent(row.pctCdi)}
                    </td>
                    <td className="py-1">{formatPercent(row.annualPct)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Step>

        <Step n={4} title="Desconto da inflação (equação de Fisher)">
          <Formula>r_real = (1 + r_líquida) / (1 + IPCA) − 1</Formula>
          <p className="tabular-nums">
            Subtrair o IPCA diretamente da taxa nominal superestima o ganho
            real. A divisão exata (Fisher) mostra o aumento verdadeiro do poder
            de compra: um retorno líquido próximo de{" "}
            {formatPercent(EX_CDI * 1.1 * 0.85)} a.a. com IPCA de{" "}
            {formatPercent(EX_IPCA)} a.a. gera{" "}
            <strong className="text-slate-800">
              {formatPercent(EX_REAL_110_CDB)} a.a. de ganho real
            </strong>
            .
          </p>
        </Step>

        <Step n={5} title="Aportes mensais por tranche individual">
          <p>
            Quando você informa aporte mensal, cada depósito é tratado como uma
            nova aplicação com data própria. No vencimento escolhido, o aporte
            feito há 2 anos paga 15% de IR, enquanto um aporte recente paga
            22,5% (e eventualmente IOF se tiver menos de 30 dias).
          </p>
        </Step>

        <Step n={6} title="O que não entra no cálculo">
          <ul className="list-disc space-y-1 pl-4">
            {RENDA_FIXA_LIMITATIONS.map((item) => (
              <li key={item} className="first-letter:uppercase">
                {item}
              </li>
            ))}
          </ul>
          <p>
            O comparador tem caráter educativo. Confira prazos de carência,
            liquidez e rating do emissor antes de investir.
          </p>
        </Step>
      </div>
    </section>
  );
}
