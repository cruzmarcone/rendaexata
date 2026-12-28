import React from "react";
import { ArrowUp } from "lucide-react";

const GUIDES = [
  {
    id: "bazin-pratica",
    title: "Como aplicar o Método Bazin na bolsa brasileira",
    paragraphs: [
      "Décio Bazin popularizou no Brasil a estratégia de comprar empresas sólidas e boas pagadoras de dividendos apenas quando o preço oferece ao menos 6% de Dividend Yield anual. Em juros reais elevados, muitos investidores elevam a régua para 7% ou 8% em ações e 8% a 10% em FIIs.",
      "Sempre prefira usar a média dos dividendos recorrentes dos últimos 3 a 5 anos, evitando extrapolar um único ano extraordinário.",
    ],
    cta: "Calcular preço teto Bazin",
  },
  {
    id: "graham-pratica",
    title: "Preço Justo de Graham: vantagens e limites",
    paragraphs: [
      "A fórmula √(22,5 × LPA × VPA) ajuda a identificar empresas lucrativas negociadas com desconto sobre lucros e patrimônio. É especialmente útil em setores maduros como energia, bancos e saneamento.",
      "Por outro lado, tende a subavaliar empresas de tecnologia ou ativos leves (asset-light) com VPA baixo e não deve ser aplicada a FIIs, bancos muito alavancados sem análise complementar ou empresas com prejuízo.",
    ],
    cta: "Testar LPA e VPA",
  },
  {
    id: "magic-number",
    title: "Por que o Magic Number acelera a renda passiva?",
    paragraphs: [
      "O Magic Number marca o ponto psicológico e matemático em que sua carteira passa a crescer sozinha: a cada mês os dividendos compram ao menos 1 nova cota ou ação, que já passa a pagar proventos no ciclo seguinte.",
      "Em FIIs de base 10 (cota em torno de R$ 10), esse marco chega muito rápido em número de cotas, mas lembre-se de que o percentual de rendimento depende da taxa de dividendos e do preço médio pago.",
    ],
    cta: "Descobrir meu Magic Number",
  },
  {
    id: "dividend-trap",
    title: "Cuidado com a armadilha de dividendos (Dividend Trap)",
    paragraphs: [
      "Um DY altíssimo no passado nem sempre significa oportunidade. Às vezes o dividendo subiu apenas porque a cotação despencou diante de deterioração operacional, aumento de dívida ou perda de contratos.",
      "Use o preço teto como filtro inicial de preço — nunca como único critério. Avalie também recorrência de caixa, payout sustentável, endividamento e, no caso de FIIs, vacância e diversificação de inquilinos.",
    ],
    cta: "Simular com margem conservadora",
  },
];

export function PrecoTetoGuide() {
  return (
    <section
      aria-labelledby="guia-pt-heading"
      className="mt-12 rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm"
    >
      <div className="max-w-3xl">
        <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
          Guia prático de valuation
        </span>
        <h2
          id="guia-pt-heading"
          className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl"
        >
          Como usar Bazin, Graham e Magic Number em ações e FIIs
        </h2>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
        {GUIDES.map((guide) => (
          <article
            key={guide.id}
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
