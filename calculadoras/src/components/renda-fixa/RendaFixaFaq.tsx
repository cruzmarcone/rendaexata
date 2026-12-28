import React from "react";

const FAQ_ITEMS = [
  {
    question:
      "Qual a diferença entre rentabilidade bruta, líquida nominal e líquida real?",
    answer:
      "A rentabilidade bruta é o rendimento antes de impostos. A líquida nominal já desconta IOF (se houver) e Imposto de Renda regressivo. A líquida real vai além e desconta também a inflação (IPCA) usando a equação de Fisher, mostrando o quanto o seu poder de compra realmente cresceu.",
  },
  {
    question: "Como funciona a taxa equivalente entre CDB e LCI/LCA?",
    answer:
      "Como LCI e LCA são isentas de IR e IOF para pessoa física, um CDB tributado precisa render uma taxa bruta maior para entregar o mesmo valor líquido no final. Como a alíquota de IR cai de 22,5% (até 180 dias) para 15% (acima de 720 dias), a taxa equivalente do CDB também muda conforme o prazo.",
  },
  {
    question: "O IOF é cobrado sobre o valor total investido ou só sobre o lucro?",
    answer:
      "O IOF incide exclusivamente sobre o rendimento bruto (o lucro da aplicação), nunca sobre o principal que você depositou. A tabela regressiva começa em 96% no 1º dia corrido e cai diariamente até zerar no 30º dia corrido. Depois do desconto do IOF, o IR regressivo incide sobre o lucro que sobrou.",
  },
  {
    question: "No Tesouro IPCA+, o Imposto de Renda incide sobre a inflação também?",
    answer:
      "Sim. Pela regra tributária brasileira vigente, o IR regressivo no Tesouro IPCA+ e em CDBs atrelados à inflação incide sobre todo o rendimento nominal — incluindo a parcela referente à correção pelo IPCA —, não apenas sobre o juro real acima da inflação.",
  },
  {
    question:
      "A calculadora inclui a taxa de custódia da B3 de 0,20% a.a. no Tesouro Direto?",
    answer:
      "Não automaticamente, pois o mesmo campo também simula CDBs e debêntures/CRIs privados sem essa taxa. Para simular o Tesouro IPCA+ com maior conservadorismo, basta subtrair cerca de 0,20 ponto percentual da taxa fixa informada no título.",
  },
];

export function RendaFixaFaq() {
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
      aria-labelledby="faq-rf-heading"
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
          id="faq-rf-heading"
          className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl"
        >
          Perguntas frequentes sobre comparação real de Renda Fixa
        </h2>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        {FAQ_ITEMS.map((item) => (
          <article
            key={item.question}
            className="rounded-xl border border-slate-100 bg-slate-50/70 p-5"
          >
            <h3 className="text-sm font-semibold leading-snug text-slate-900">
              {item.question}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
              {item.answer}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
