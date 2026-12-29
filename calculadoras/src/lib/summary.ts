import { MonthlyRow, SimulationInput, SimulationResult } from "./finance";
import {
  formatBRL,
  formatMonthsAsYearsAndMonths,
  formatPercent,
} from "./formatters";

export const SIMULATOR_URL = "https://rendaexata.com.br/amortizar-ou-investir/";

export const SIMULATION_LIMITATIONS = [
  "seguros obrigatórios do contrato (MIP e DFI)",
  "tarifas e taxas administrativas",
  "correção do saldo devedor por TR ou IPCA",
  "variação futura das taxas (CDI, Selic ou juros do contrato)",
  "inflação, IOF, risco de crédito e liquidez do investimento",
];

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

function verdictLine(result: SimulationResult): string {
  if (result.vencedor === "EMPATE") {
    return "Empate técnico: sem diferença financeira relevante entre os cenários.";
  }
  const vencedor =
    result.vencedor === "INVESTIR"
      ? "Investir em Renda Fixa"
      : "Amortizar o financiamento";
  return `${vencedor} vence por ${formatBRL(result.diferencaReais)} de patrimônio líquido no prazo original.`;
}

/**
 * Gera um resumo em texto puro da simulação para copiar, colar ou guardar.
 * Executado só no navegador do visitante — nada é enviado a servidores.
 */
export function buildSimulationSummary(
  input: SimulationInput,
  result: SimulationResult,
  date: Date = new Date()
): string {
  const ir = input.comImpostoRenda
    ? "com IR regressivo (22,5% a 15%)"
    : "isenta de IR (ex.: LCI/LCA)";
  const estrategia =
    input.estrategiaAmortizacao === "REDUZIR_PRAZO"
      ? "Reduzir prazo"
      : "Reduzir parcela";
  const sistema = input.sistemaAmortizacao === "SAC" ? "SAC" : "Price";

  const lines = [
    "Simulação RendaExata — Amortizar Financiamento ou Investir?",
    `Data: ${dateFormatter.format(date)}`,
    "",
    "DADOS INFORMADOS",
    `• Saldo devedor atual: ${formatBRL(input.saldoDevedorAtual)}`,
    `• Prazo restante: ${result.mesesBase} meses (${formatMonthsAsYearsAndMonths(result.mesesBase)})`,
    `• Juros do financiamento: ${formatPercent(input.taxaJurosAnual)} a.a. (${formatPercent(result.taxaMensalFinanciamento * 100)} a.m.)`,
    `• Sistema: ${sistema} · Estratégia: ${estrategia}`,
    `• Aporte extra mensal: ${formatBRL(input.aporteExtraMensal)} · Aporte único hoje: ${formatBRL(input.aporteExtraUnico)}`,
    `• Renda Fixa: ${formatPercent(input.rentabilidadeAnual)} a.a. (${formatPercent(result.taxaMensalInvestimento * 100)} a.m.), ${ir}`,
    "",
    "RESULTADO",
    `• ${verdictLine(result)}`,
    `• Patrimônio líquido final — Investir: ${formatBRL(result.saldoLiquidoInvestidoFinal)}`,
    `• Patrimônio líquido final — Amortizar: ${formatBRL(result.patrimonioLiquidoAmortizarFinal)}`,
    `• Juros economizados ao amortizar: ${formatBRL(result.economiaJuros)}`,
  ];

  if (result.mesesEconomizados > 0) {
    lines.push(
      `• Quitação antecipada em ${formatMonthsAsYearsAndMonths(result.mesesEconomizados)}`
    );
  }
  if (input.comImpostoRenda) {
    lines.push(
      `• IR estimado no cenário Investir: ${formatBRL(result.totalImpostoRendaPago)}`
    );
  }

  lines.push(
    "",
    "PREMISSAS",
    "• Taxas anuais convertidas para mensais por juros compostos.",
    "• Os dois cenários usam o mesmo desembolso mensal; o que sobra é reinvestido na mesma Renda Fixa.",
    `• Não considera: ${SIMULATION_LIMITATIONS.join("; ")}.`,
    "",
    "Resultado educativo, não é recomendação financeira. Use a taxa efetiva de juros do contrato (evite o CET integral) e avalie seguros, tarifas e indexadores antes de decidir.",
    `Refaça a simulação: ${SIMULATOR_URL}`
  );

  return lines.join("\n");
}

function csvNumber(value: number): string {
  if (!Number.isFinite(value)) return "0,00";
  return value.toFixed(2).replace(".", ",");
}

/**
 * Gera planilha CSV (separador ";" e vírgula decimal, padrão do Excel/LibreOffice no Brasil).
 */
export function buildMonthlyCsv(series: MonthlyRow[]): string {
  const header = [
    "Mês",
    "Parcela (sem aporte)",
    "Juros (sem aporte)",
    "Saldo devedor (sem aporte)",
    "Parcela (amortizando)",
    "Juros (amortizando)",
    "Aporte extra aplicado",
    "Saldo devedor (amortizando)",
    "Patrimônio líquido reinvestido (amortizando)",
    "Total aportado (investindo)",
    "Saldo bruto investido",
    "Saldo líquido investido",
  ];

  const rows = series.map((row) =>
    [
      String(row.mes),
      csvNumber(row.parcelaBase),
      csvNumber(row.jurosBase),
      csvNumber(row.saldoDevedorBase),
      csvNumber(row.parcelaAmortizado),
      csvNumber(row.jurosAmortizado),
      csvNumber(row.aporteExtraAplicado),
      csvNumber(row.saldoDevedorAmortizado),
      csvNumber(row.saldoLiquidoReinvestidoAmortizar),
      csvNumber(row.totalAportadoInvestimento),
      csvNumber(row.saldoBrutoInvestido),
      csvNumber(row.saldoLiquidoInvestido),
    ].join(";")
  );

  return [header.join(";"), ...rows].join("\r\n");
}
