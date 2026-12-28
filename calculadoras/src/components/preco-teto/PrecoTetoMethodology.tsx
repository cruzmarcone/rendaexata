import React from "react";
import {
  calculateBazinPrice,
  calculateGrahamPrice,
  calculateMagicNumber,
  calculateMarginOfSafety,
} from "@/lib/preco-teto";
import { formatBRL, formatInteger, formatPercent } from "@/lib/formatters";
import { PRECO_TETO_LIMITATIONS } from "@/lib/preco-teto-summary";

const EX_DIV_ANUAL = 2.6;
const EX_DY_MIN = 6;
const EX_COTACAO_ACAO = 32.5;
const EX_BAZIN = calculateBazinPrice(EX_DIV_ANUAL, EX_DY_MIN) ?? 0;
const EX_MARGEM_BAZIN = calculateMarginOfSafety(EX_COTACAO_ACAO, EX_BAZIN) ?? 0;

const EX_LPA = 4.5;
const EX_VPA = 22.0;
const EX_GRAHAM = calculateGrahamPrice(EX_LPA, EX_VPA) ?? 0;
const EX_MARGEM_GRAHAM =
  calculateMarginOfSafety(EX_COTACAO_ACAO, EX_GRAHAM) ?? 0;

const EX_FII_COTACAO = 100;
const EX_FII_DIV_MES = 0.9;
const EX_MAGIC_FII = calculateMagicNumber(EX_FII_COTACAO, EX_FII_DIV_MES) ?? 0;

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

export function PrecoTetoMethodology() {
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
            Regras tributárias e premissas revisadas em 2026
          </span>
        </div>
        <h2
          id="como-calculamos-heading"
          className="mt-1.5 text-xl font-bold text-slate-900 sm:text-2xl"
        >
          Como calculamos Preço Teto, Graham e Magic Number
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          As fórmulas abaixo rodam 100% no seu navegador com dados locais —
          nenhum valor digitado é enviado a servidores.{" "}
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
        <Step n={1} title="Preço Teto Bazin">
          <Formula>Preço Teto = Dividendo Anual ÷ DY Mínimo Desejado</Formula>
          <p className="tabular-nums">
            Criado por Décio Bazin para investidores focados em dividendos no
            Brasil (referência clássica de {EX_DY_MIN}% a.a.). Exemplo: ação que
            paga {formatBRL(EX_DIV_ANUAL)}/ano com meta de {EX_DY_MIN}% tem teto
            de{" "}
            <strong className="text-slate-800">{formatBRL(EX_BAZIN)}</strong>.
          </p>
        </Step>

        <Step n={2} title="Preço Justo de Benjamin Graham (Ações)">
          <Formula>Preço Justo = √(22,5 × LPA × VPA)</Formula>
          <p className="tabular-nums">
            O fator 22,5 deriva dos tetos defensivos de Graham (P/L máximo de 15
            × P/VP máximo de 1,5). Exemplo com LPA de {formatBRL(EX_LPA)} e VPA
            de {formatBRL(EX_VPA)}: preço justo de{" "}
            <strong className="text-slate-800">{formatBRL(EX_GRAHAM)}</strong>.
            Não se aplica a FIIs nem a empresas com prejuízo (LPA ≤ 0).
          </p>
        </Step>

        <Step n={3} title="Margem de Segurança (%)">
          <Formula>Margem = ((Preço Referência − Cotação) ÷ Preço Referência) × 100</Formula>
          <p className="tabular-nums">
            Mede o desconto (ou prêmio) da cotação atual em relação ao preço
            teto ou justo. Cotada a {formatBRL(EX_COTACAO_ACAO)}, a ação do
            exemplo apresenta margem de{" "}
            <strong className="text-emerald-700">
              +{formatPercent(EX_MARGEM_BAZIN)}
            </strong>{" "}
            por Bazin e{" "}
            <strong className="text-emerald-700">
              +{formatPercent(EX_MARGEM_GRAHAM)}
            </strong>{" "}
            por Graham.
          </p>
        </Step>

        <Step n={4} title="Magic Number (Bola de Neve)">
          <Formula>Magic Number = ⌈ Cotação Atual ÷ Dividendo Mensal por Cota ⌉</Formula>
          <p className="tabular-nums">
            Arredondamos sempre para cima para garantir a compra de{" "}
            <strong>1 cota inteira</strong>. Exemplo clássico de FII: cota a{" "}
            {formatBRL(EX_FII_COTACAO)} pagando {formatBRL(EX_FII_DIV_MES)}/mês
            precisa de{" "}
            <strong className="text-slate-800">
              {formatInteger(EX_MAGIC_FII)} cotas
            </strong>{" "}
            para gerar 1 nova cota sozinha todo mês (investimento aproximado de{" "}
            {formatBRL(EX_MAGIC_FII * EX_FII_COTACAO)}).
          </p>
        </Step>

        <Step n={5} title="Simulação mensal com caixa residual">
          <p>
            Todo mês somamos os dividendos recebidos, o aporte mensal e a sobra
            de caixa do mês anterior. Compramos o maior número inteiro de novas
            cotas/ações possível e carregamos o troco restante para o mês
            seguinte — exatamente como ocorre na corretora.
          </p>
        </Step>

        <Step n={6} title="O que não entra no cálculo">
          <ul className="list-disc space-y-1 pl-4">
            {PRECO_TETO_LIMITATIONS.map((item) => (
              <li key={item} className="first-letter:uppercase">
                {item}
              </li>
            ))}
          </ul>
          <p>
            Na tributação brasileira atual, dividendos de ações e rendimentos de
            FIIs listados seguem isentos de IR na pessoa física (observadas as
            regras legais), enquanto JCP sofre 15% na fonte. Confira sempre a
            classificação dos proventos da empresa.
          </p>
        </Step>
      </div>
    </section>
  );
}
