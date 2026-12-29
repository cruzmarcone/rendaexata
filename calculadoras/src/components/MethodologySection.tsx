import React from "react";
import {
  annualToMonthlyRate,
  calculatePricePayment,
  getRegressiveIRRate,
  monthsToCalendarDays,
} from "@/lib/finance";
import { formatBRL, formatPercent } from "@/lib/formatters";
import { SIMULATION_LIMITATIONS } from "@/lib/summary";

// Exemplos com números fictícios, calculados pelas mesmas funções do simulador.
const EX_TAXA_ANUAL = 12;
const EX_TAXA_MENSAL = annualToMonthlyRate(EX_TAXA_ANUAL);

const EX_APLICACAO = 10000;
const EX_PRAZOS = [6, 12, 24].map((meses) => {
  const dias = monthsToCalendarDays(meses);
  const bruto = EX_APLICACAO * Math.pow(1 + EX_TAXA_MENSAL, meses);
  const rendimento = bruto - EX_APLICACAO;
  const aliquota = getRegressiveIRRate(dias);
  const imposto = rendimento * aliquota;
  return { meses, dias, bruto, rendimento, aliquota, imposto, liquido: bruto - imposto };
});

const EX_SALDO = 100000;
const EX_PRAZO = 120;
const EX_JUROS_ANUAL = 10.5;
const EX_JUROS_MENSAL = annualToMonthlyRate(EX_JUROS_ANUAL);
const EX_JUROS_MES1 = EX_SALDO * EX_JUROS_MENSAL;
const EX_SAC_AMORT = EX_SALDO / EX_PRAZO;
const EX_SAC_PRIMEIRA = EX_SAC_AMORT + EX_JUROS_MES1;
const EX_SAC_ULTIMA = EX_SAC_AMORT * (1 + EX_JUROS_MENSAL);
const EX_PRICE_PMT = calculatePricePayment(EX_SALDO, EX_JUROS_MENSAL, EX_PRAZO);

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

export function MethodologySection() {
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
            Regras tributárias (IR regressivo) revisadas em 2026
          </span>
        </div>
        <h2
          id="como-calculamos-heading"
          className="mt-1.5 text-xl sm:text-2xl font-bold text-slate-900"
        >
          Como calculamos
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Tudo roda no seu navegador, com as fórmulas abaixo. Os exemplos usam
          números fictícios e são gerados pelo mesmo código do simulador.{" "}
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
        <Step n={1} title="Taxa anual → taxa mensal equivalente">
          <Formula>taxa mensal = (1 + taxa anual)^(1/12) − 1</Formula>
          <p className="tabular-nums">
            Exemplo: {formatPercent(EX_TAXA_ANUAL)} ao ano viram{" "}
            <strong className="text-slate-800">
              {formatPercent(EX_TAXA_MENSAL * 100, 4)} ao mês
            </strong>
            , e não 1,00% (dividir por 12 superestima a taxa). A mesma conversão
            vale para os juros do financiamento e para a Renda Fixa.
          </p>
        </Step>

        <Step n={2} title="Rentabilidade bruta → líquida (IR regressivo)">
          <Formula>líquido = bruto − (bruto − aplicado) × alíquota</Formula>
          <p>
            O imposto incide só sobre o rendimento, com alíquota que cai
            conforme os dias corridos: 22,5% (até 180), 20% (até 360), 17,5%
            (até 720) e 15% (acima de 720). Exemplo com{" "}
            {formatBRL(EX_APLICACAO)} a {formatPercent(EX_TAXA_ANUAL)} a.a.:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[22rem] text-xs tabular-nums">
              <thead>
                <tr className="text-left text-slate-500">
                  <th className="py-1 pr-2 font-medium">Prazo</th>
                  <th className="py-1 pr-2 font-medium">Bruto</th>
                  <th className="py-1 pr-2 font-medium">IR</th>
                  <th className="py-1 font-medium">Líquido</th>
                </tr>
              </thead>
              <tbody className="text-slate-700">
                {EX_PRAZOS.map((p) => (
                  <tr key={p.meses} className="border-t border-slate-200/70">
                    <td className="py-1 pr-2">
                      {p.meses} meses ({p.dias} dias)
                    </td>
                    <td className="py-1 pr-2">{formatBRL(p.bruto)}</td>
                    <td className="py-1 pr-2">
                      {formatBRL(p.imposto)} ({formatPercent(p.aliquota * 100, 1)})
                    </td>
                    <td className="py-1 font-semibold text-slate-900">
                      {formatBRL(p.liquido)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Step>

        <Step n={3} title="Cada aporte tem o seu próprio relógio de IR">
          <p>
            Como acontece em um CDB ou no Tesouro Direto, cada aporte mensal é
            tratado como uma aplicação separada: o aporte do mês 1 pode estar na
            faixa de 15% enquanto o do mês 30 ainda paga 22,5%. O simulador
            soma o valor líquido de todos eles mês a mês — sem aplicar uma
            alíquota única “otimista” sobre tudo.
          </p>
          <p>
            Se você desligar o IR (LCI, LCA, CRI, CRA ou debêntures
            incentivadas), o rendimento entra integralmente.
          </p>
        </Step>

        <Step n={4} title="Tabela SAC e Tabela Price">
          <Formula>SAC: parcela = saldo/prazo + saldo atual × taxa</Formula>
          <Formula>Price: parcela = saldo × i / (1 − (1 + i)^−prazo)</Formula>
          <p className="tabular-nums">
            Exemplo: {formatBRL(EX_SALDO)} em {EX_PRAZO} meses a{" "}
            {formatPercent(EX_JUROS_ANUAL)} a.a. Na SAC, a 1ª parcela é{" "}
            <strong className="text-slate-800">{formatBRL(EX_SAC_PRIMEIRA)}</strong>{" "}
            e cai até {formatBRL(EX_SAC_ULTIMA)}. Na Price, todas são de{" "}
            <strong className="text-slate-800">{formatBRL(EX_PRICE_PMT)}</strong>
            . Nas duas, o 1º mês tem {formatBRL(EX_JUROS_MES1)} de juros.
          </p>
          <p>
            Ao amortizar, o aporte extra abate o saldo devedor. Em “reduzir
            prazo” a parcela original é mantida e o contrato termina antes; em
            “reduzir parcela” ela é recalculada para o prazo restante.
          </p>
        </Step>

        <Step n={5} title="Comparação justa: mesmo dinheiro nos dois cenários">
          <p>
            Nos dois cenários você desembolsa o mesmo valor todo mês (parcela
            original + aporte extra). Quando a amortização reduz a parcela ou
            quita a dívida antes, a diferença é aplicada na mesma Renda Fixa,
            com o mesmo IR.
          </p>
          <p>
            No fim do prazo original comparamos o{" "}
            <strong className="text-slate-800">patrimônio líquido</strong> de
            cada caminho. Quem terminar com mais dinheiro, já descontado o IR,
            vence — e a diferença é o valor destacado no resultado.
          </p>
        </Step>

        <Step n={6} title="O que não entra no cálculo">
          <ul className="list-disc space-y-1 pl-4">
            {SIMULATION_LIMITATIONS.map((item) => (
              <li key={item} className="first-letter:uppercase">
                {item}
              </li>
            ))}
          </ul>
          <p>
            Por isso o resultado é educativo. Prefira informar a{" "}
            <strong className="text-slate-800">
              taxa efetiva de juros do contrato
            </strong>{" "}
            (e não o CET integral): tarifas já pagas, tarifa mensal fixa e
            seguro DFI não reduzem proporcionalmente com o saldo devedor, então
            aplicar o CET cheio pode superestimar a economia ao amortizar.
          </p>
        </Step>
      </div>
    </section>
  );
}
