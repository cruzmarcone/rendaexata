import React from "react";

const FAQ_ITEMS = [
  {
    question: "O que é o Preço Teto de Décio Bazin e como ele é calculado?",
    answer:
      "O Preço Teto Bazin é o valor máximo sugerido para pagar por uma ação ou FII visando receber um Dividend Yield mínimo desejado. A fórmula divide o dividendo anual médio por ação ou cota pela taxa desejada — usando como referência clássica 6% ao ano (Dividendo Anual ÷ 0,06).",
  },
  {
    question: "Por que a fórmula de Graham não se aplica a FIIs?",
    answer:
      "A fórmula de Benjamin Graham — √(22,5 × LPA × VPA) — foi desenhada para empresas produtivas e utiliza lucro por ação (LPA) com múltiplos de bolsa (P/L máximo de 15 e P/VP máximo de 1,5). Fundos Imobiliários são obrigados a distribuir ao menos 95% do lucro semestral em caixa e são avaliados principalmente por Dividend Yield, P/VP, cap rate e qualidade dos imóveis ou recebíveis.",
  },
  {
    question: "O que é o Magic Number no Efeito Bola de Neve?",
    answer:
      "Magic Number é o número mínimo de cotas ou ações necessário para que os dividendos pagos mensalmente sejam suficientes para comprar ao menos 1 nova cota/ação sozinhos, sem depender de novos aportes do seu bolso. O cálculo divide a cotação atual pelo dividendo mensal médio por cota e arredonda para cima.",
  },
  {
    question: "Qual é a diferença entre margem de segurança positiva e negativa?",
    answer:
      "Margem de segurança positiva significa que a cotação atual está abaixo do preço teto (ou justo), indicando desconto segundo o método escolhido. Margem negativa indica que o ativo está negociado acima do teto definido, entregando um Dividend Yield menor que a meta estipulada.",
  },
  {
    question: "Ações pagam dividendos todo mês como os FIIs?",
    answer:
      "A maioria das ações brasileiras paga proventos de forma trimestral, semestral ou anual (embora alguns bancos e empresas paguem mensalmente). Na calculadora, convertemos o dividendo anual em média mensal para permitir uma comparação uniforme do Magic Number e da evolução da bola de neve.",
  },
];

export function PrecoTetoFaq() {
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
      aria-labelledby="faq-pt-heading"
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
          id="faq-pt-heading"
          className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl"
        >
          Perguntas frequentes sobre Preço Teto, Graham e Bola de Neve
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
