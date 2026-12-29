import React from "react";

const FAQ_ITEMS = [
  {
    question:
      "Como saber se vale mais a pena amortizar o financiamento ou investir em Renda Fixa?",
    answer:
      "Compare a taxa efetiva de juros do financiamento (somada ao indexador, se houver) com a rentabilidade líquida do investimento após o Imposto de Renda, ambos ao ano. Em CDB ou Tesouro Direto, o IR segue a tabela regressiva de 22,5% (até 180 dias) a 15% (acima de 720 dias) sobre o rendimento. Se o rendimento líquido superar o custo evitável da dívida, investir tende a construir mais patrimônio; caso contrário, amortizar é a escolha mais rentável e livre de risco.",
  },
  {
    question: "A simulação considera seguros, tarifas e correção pela TR ou IPCA?",
    answer:
      "Não. O cálculo usa a taxa de juros informada, sem seguros obrigatórios (MIP e DFI), tarifas administrativas ou correção do saldo por TR ou IPCA. Evite usar o CET integral no campo de juros, pois tarifas já pagas e seguro DFI não caem com o saldo devedor — informe a taxa efetiva de juros do contrato e, se houver indexador, componha a projeção do índice à taxa.",
  },
  {
    question: "O que significa o “ponto de virada” no resultado?",
    answer:
      "É o mês em que o saldo líquido acumulado no cenário Investir fica igual ou maior que o saldo devedor do financiamento sem aportes. A partir dali, você teria dinheiro suficiente para quitar a dívida à vista, se quisesse — mantendo a flexibilidade de decidir depois.",
  },
  {
    question: "Posso usar o FGTS para amortizar o financiamento?",
    answer:
      "Em financiamentos habitacionais enquadrados no SFH, em geral é possível usar o saldo do FGTS para amortizar ou reduzir parcelas, respeitando regras como o intervalo mínimo de dois anos entre utilizações. Confira as condições com o seu banco. No simulador, informe o valor como Aporte Extra Único Hoje.",
  },
];

export function FaqSection() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <section
      aria-labelledby="faq-heading"
      className="mt-12 rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="max-w-3xl">
        <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
          Dúvidas Frequentes
        </span>
        <h2
          id="faq-heading"
          className="mt-1 text-xl sm:text-2xl font-bold text-slate-900"
        >
          Perguntas frequentes sobre amortização SAC, Price e Renda Fixa
        </h2>
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        {FAQ_ITEMS.map((item) => (
          <article
            key={item.question}
            className="rounded-xl border border-slate-100 bg-slate-50/70 p-5"
          >
            <h3 className="text-sm font-semibold text-slate-900 leading-snug">
              {item.question}
            </h3>
            <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
              {item.answer}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
