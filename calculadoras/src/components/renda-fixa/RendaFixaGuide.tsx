import React from "react";
import { ArrowUp } from "lucide-react";

const GUIDES = [
  {
    id: "cdb-lci",
    title: "Quando uma LCI ou LCA ganha de um CDB?",
    paragraphs: [
      "Em prazos curtos (até 180 dias), a alíquota de 22,5% do IR favorece bastante os títulos isentos. Nessa faixa, uma LCI de 85% do CDI costuma empatar com um CDB próximo de 110% do CDI.",
      "Acima de 720 dias, com o IR mínimo de 15%, a vantagem da isenção diminui — e o efeito de diferimento fiscal do imposto cobrado só no vencimento ajuda o CDB em prazos bem longos.",
    ],
    cta: "Comparar CDB e LCI/LCA",
  },
  {
    id: "ipca-real",
    title: "Por que olhar a rentabilidade real acima do IPCA?",
    paragraphs: [
      "Ver o saldo subir em reais nem sempre significa enriquecer. Se um título entrega 10% líquido no ano e o IPCA fecha em 6%, seu poder de compra real avançou cerca de 3,77%, e não 4% — e muito menos 10%.",
      "Em prazos de 5 a 15 anos, pequenas diferenças de taxa real líquida geram grandes diferenças no patrimônio ajustado para preços de hoje.",
    ],
    cta: "Simular ganho real",
  },
  {
    id: "iof-30",
    title: "Atenção ao IOF nos primeiros 29 dias",
    paragraphs: [
      "O IOF é regressivo e corrói até 96% do rendimento de títulos tributados se o resgate ocorrer no 1º dia após a aplicação. No 15º dia ainda leva metade do lucro bruto; somente a partir do 30º dia corrido cai para zero.",
      "Se você precisa de liquidez imediata dentro do mês, teste a opção de prazo em dias acima para enxergar o impacto no gráfico diário.",
    ],
    cta: "Testar prazo abaixo de 30 dias",
  },
  {
    id: "tesouro-ipca",
    title: "Tesouro IPCA+ vs. pós-fixado atrelado ao CDI",
    paragraphs: [
      "O Tesouro IPCA+ trava uma taxa real fixa até o vencimento, protegendo contra surpresas inflacionárias no longo prazo. Já CDBs e Tesouro Selic acompanham a Selic/CDI vigente ao longo do tempo.",
      "Lembre-se de que, ao vender um título IPCA+ ou prefixado antes do vencimento, há marcação a mercado — podendo gerar ganho ou perda temporária.",
    ],
    cta: "Comparar Tesouro IPCA+ e CDI",
  },
];

export function RendaFixaGuide() {
  return (
    <section
      aria-labelledby="guia-rf-heading"
      className="mt-12 rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm"
    >
      <div className="max-w-3xl">
        <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
          Guia prático no Brasil
        </span>
        <h2
          id="guia-rf-heading"
          className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl"
        >
          Como escolher melhor entre CDB, LCI/LCA e Tesouro Direto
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
