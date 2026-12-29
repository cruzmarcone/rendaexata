"use client";

import React from "react";
import { ArrowUp } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

const GUIDES = [
  {
    id: "cdb",
    title: "Amortizar financiamento ou investir em CDB?",
    paragraphs: [
      "Compare os juros do financiamento com o que o CDB rende depois do Imposto de Renda — não com a taxa bruta anunciada. Um CDB de 12% ao ano entrega cerca de 10,2% líquidos em aplicações acima de dois anos (12% × 0,85). Se o financiamento custa 10,5% ao ano, amortizar passa a ser mais vantajoso, mesmo com a taxa bruta do CDB sendo maior.",
      "Amortizar é um “rendimento” garantido e sem risco, igual aos juros que você deixa de pagar. Investir mantém o dinheiro disponível. Por isso, antes de amortizar, vale garantir uma reserva de emergência com liquidez.",
    ],
    cta: "Simular CDB vs. financiamento",
  },
  {
    id: "sac-price",
    title: "SAC ou Price: onde a amortização extra pesa mais?",
    paragraphs: [
      "Na Tabela SAC a amortização mensal é fixa e os juros caem mês a mês, então a parcela diminui com o tempo. Na Tabela Price a parcela é fixa: no começo ela é formada principalmente por juros e abate pouco do saldo devedor.",
      "Por isso, um aporte extra no início de um contrato Price costuma eliminar uma fatia maior de juros futuros. Troque o sistema no simulador e compare o resultado com os seus próprios números.",
    ],
    cta: "Comparar SAC e Price",
  },
  {
    id: "prazo-parcela",
    title: "Reduzir prazo ou reduzir parcela?",
    paragraphs: [
      "Reduzir o prazo mantém o valor da parcela e elimina as últimas prestações do contrato. É a opção que normalmente gera a maior economia total de juros.",
      "Reduzir a parcela mantém o prazo e alivia o orçamento mensal já no mês seguinte. Na simulação, essa folga é reinvestida automaticamente, para que a comparação continue justa. Alterne a estratégia no formulário para ver a diferença.",
    ],
    cta: "Testar as duas estratégias",
  },
  {
    id: "cet",
    title: "Taxa de juros efetiva vs. CET: qual informar no simulador?",
    paragraphs: [
      "O CET (Custo Efetivo Total) reúne juros, seguros (MIP e DFI), tarifas administrativas e despesas iniciais em uma única taxa anual. Ele é excelente para comparar propostas na hora de contratar o crédito.",
      "Na amortização antecipada, porém, nem todo custo incluído no CET é evitável: tarifas já pagas, tarifa fixa mensal e seguro DFI não caem com o saldo devedor. Para evitar superestimar a economia, informe a taxa efetiva de juros do contrato (e, se houver TR/IPCA, some a projeção do índice).",
    ],
    cta: "Simular com a taxa efetiva",
  },
];

export function GuideSection() {
  return (
    <section
      aria-labelledby="guia-heading"
      className="mt-12 rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm"
    >
      <div className="max-w-3xl">
        <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
          Guia rápido
        </span>
        <h2
          id="guia-heading"
          className="mt-1 text-xl sm:text-2xl font-bold text-slate-900"
        >
          Dúvidas comuns antes de amortizar ou investir
        </h2>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
        {GUIDES.map((guide) => (
          <article
            key={guide.id}
            id={`guia-${guide.id}`}
            className="flex flex-col rounded-xl border border-slate-100 bg-slate-50/70 p-5"
          >
            <h3 className="text-base font-semibold leading-snug text-slate-900">
              {guide.title}
            </h3>
            <div className="mt-2.5 flex-1 space-y-2.5 text-sm leading-relaxed text-slate-600">
              {guide.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <a
              href="#simulador"
              onClick={() =>
                trackEvent("guide_cta_click", {
                  tool_name: "amortizacao",
                  guide_topic: guide.id as "cdb" | "sac-price" | "prazo-parcela" | "cet",
                })
              }
              className="mt-4 inline-flex items-center gap-1.5 self-start rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              {guide.cta}
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
