import React from "react";

const FAQ_ITEMS = [
  {
    question:
      "Qual a diferença entre Tabela SAC e Tabela Price na hora de amortizar?",
    answer:
      "Na Tabela SAC (Sistema de Amortização Constante), a parte da parcela que abate a dívida é fixa e os juros diminuem todos os meses, fazendo a prestação cair ao longo do tempo. Na Tabela Price, a prestação total é fixa: no início você paga proporcionalmente mais juros e amortiza menos o saldo devedor. Por isso, aportes extras na Price costumam gerar um impacto percentual ainda maior na redução de juros futuros.",
  },
  {
    question:
      "É melhor amortizar reduzindo o prazo ou reduzindo o valor da parcela?",
    answer:
      "Matematicamente, reduzir o prazo gera maior economia total de juros porque você mantém o ritmo de amortização original e elimina parcelas inteiras do final do contrato. Já reduzir a parcela diminui o compromisso mensal no orçamento imediato, sendo útil para quem busca folga no fluxo de caixa, embora mantenha a dívida ativa por mais tempo caso não faça novos aportes.",
  },
  {
    question:
      "Como saber se vale mais a pena amortizar o financiamento ou investir em Renda Fixa?",
    answer:
      "Compare o Custo Efetivo do financiamento (taxa anual) com a rentabilidade líquida do investimento após o Imposto de Renda. Em aplicações como CDB ou Tesouro Direto, o IR segue a tabela regressiva de 22,5% (até 180 dias) até 15% (acima de 720 dias) sobre o rendimento. Se o rendimento líquido anual superar os juros do financiamento, investir tende a construir mais patrimônio; caso contrário, amortizar é a escolha mais rentável e livre de risco.",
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

      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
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
