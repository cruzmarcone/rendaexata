import { PrecoTetoInput, PrecoTetoResult } from "./preco-teto";
import {
  formatBRL,
  formatInteger,
  formatMonthsAsYearsAndMonths,
  formatPercent,
} from "./formatters";

export const PRECO_TETO_URL = "https://rendaexata.com.br/preco-teto-acoes-fiis/";

export const PRECO_TETO_LIMITATIONS = [
  "oscilação futura da cotação do ativo e variação nos dividendos distribuídos",
  "imposto de renda sobre ganho de capital na venda ou sobre Juros sobre Capital Próprio (JCP, 15% na fonte)",
  "mudanças regulatórias ou tributárias futuras sobre dividendos e rendimentos de FIIs",
  "qualidade da empresa ou fundo (endividamento, governança, vacância, payout sustentável)",
  "eventos não recorrentes que inflaram dividendos passados (dividend trap)",
];

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

function csvNumber(value: number): string {
  if (!Number.isFinite(value)) return "0,00";
  return value.toFixed(2).replace(".", ",");
}

export function buildPrecoTetoSummary(
  input: PrecoTetoInput,
  result: PrecoTetoResult,
  date: Date = new Date()
): string {
  const ativoLabel = input.tipoAtivo === "ACAO" ? "Ação" : "FII";
  const unidade = input.tipoAtivo === "ACAO" ? "ações" : "cotas";

  const lines = [
    "Simulação RendaExata — Preço Teto e Efeito Bola de Neve",
    `Data: ${dateFormatter.format(date)}`,
    "",
    "DADOS DO ATIVO",
    `• Tipo: ${ativoLabel} · Cotação atual: ${formatBRL(input.cotacaoAtual)}`,
    `• Dividendo anual projetado: ${formatBRL(result.dividendoAnualPorCota)} (${formatBRL(result.dividendoMensalPorCota)}/mês · DY atual ${formatPercent(result.dyAtualPercent)})`,
    `• DY mínimo desejado (Bazin): ${formatPercent(input.dyMinimoBazin)}`,
  ];

  if (input.tipoAtivo === "ACAO") {
    lines.push(
      `• LPA: ${formatBRL(input.lpa)} · VPA: ${formatBRL(input.vpa)}`
    );
  }

  lines.push(
    `• Posição inicial: ${formatInteger(result.cotasIniciaisEfetivas)} ${unidade} · Aporte mensal: ${formatBRL(input.aporteMensal)}`,
    "",
    "VALUATION & BOLA DE NEVE"
  );

  if (result.precoTetoBazin !== null) {
    lines.push(
      `• Preço Teto Bazin: ${formatBRL(result.precoTetoBazin)} (margem de segurança: ${formatPercent(result.margemSegurancaBazin ?? 0)})`
    );
  }
  if (input.tipoAtivo === "ACAO" && result.precoJustoGraham !== null) {
    lines.push(
      `• Preço Justo Graham: ${formatBRL(result.precoJustoGraham)} (margem de segurança: ${formatPercent(result.margemSegurancaGraham ?? 0)})`
    );
  }
  if (result.magicNumber !== null) {
    lines.push(
      `• Magic Number: ${formatInteger(result.magicNumber)} ${unidade} (~${formatBRL(result.patrimonioMagicNumber ?? 0)} investidos)`
    );
  }
  if (result.mesPontoVirada === 0) {
    lines.push("• Ponto de virada: já atingido na posição inicial.");
  } else if (result.mesPontoVirada !== null) {
    lines.push(
      `• Ponto de virada: mês ${result.mesPontoVirada} (${formatMonthsAsYearsAndMonths(result.mesPontoVirada)})`
    );
  }

  lines.push(
    `• Ao final de ${input.prazoMeses} meses: ${formatInteger(result.cotasFinais)} ${unidade} | Renda passiva de ${formatBRL(result.rendaPassivaMensalFinal)}/mês | Patrimônio de ${formatBRL(result.patrimonioFinal)}`,
    "",
    "Resultado educativo — não constitui recomendação de compra ou venda de ativos.",
    `Refaça a simulação: ${PRECO_TETO_URL}`
  );

  return lines.join("\n");
}

export function buildPrecoTetoCsv(result: PrecoTetoResult): string {
  const header = [
    "Mês",
    "Cotas Início",
    "Dividendos no Mês",
    "Novas Cotas (Total)",
    "Cotas Compradas só com Dividendos",
    "Cotas Fim do Mês",
    "Caixa Residual",
    "Total Aportado",
    "Dividendos Acumulados",
    "Patrimônio Total",
    "Magic Number Atingido",
  ];

  const rows = result.seriesMensal.map((row) =>
    [
      String(row.mes),
      String(row.cotasInicioMes),
      csvNumber(row.dividendosMes),
      String(row.novasCotasTotal),
      String(row.novasCotasPorDividendos),
      String(row.cotasFimMes),
      csvNumber(row.caixaResidual),
      csvNumber(row.totalAportado),
      csvNumber(row.dividendosAcumulados),
      csvNumber(row.patrimonioTotal),
      row.atingiuMagicNumber ? "Sim" : "Não",
    ].join(";")
  );

  return [header.join(";"), ...rows].join("\r\n");
}
