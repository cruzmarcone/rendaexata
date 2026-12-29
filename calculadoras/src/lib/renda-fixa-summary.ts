import {
  formatTituloRateLabel,
  RendaFixaInput,
  RendaFixaSimulationResult,
} from "./renda-fixa";
import { formatBRL, formatDaysLabel, formatPercent } from "./formatters";

export const RENDA_FIXA_URL = "https://rendaexata.com.br/comparador-renda-fixa/";

export const RENDA_FIXA_LIMITATIONS = [
  "taxa de custódia da B3 no Tesouro Direto (0,20% a.a. sobre títulos públicos, com isenção até R$ 10 mil no Tesouro Selic)",
  "prazo mínimo regulamentar de carência/vencimento de LCI e LCA (Resolução CMN), que na prática não permitem resgate em prazos curtos como 15 dias",
  "marcação a mercado em resgates antecipados de títulos prefixados e Tesouro IPCA+",
  "variação futura da taxa Selic/CDI e da inflação (IPCA) ao longo do prazo",
  "risco de crédito do emissor e regras de cobertura do FGC (até R$ 250 mil por CPF e instituição)",
  "eventual come-cotas ou mudanças legislativas futuras sobre alíquotas de tributação",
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

export function buildRendaFixaSummary(
  input: RendaFixaInput,
  result: RendaFixaSimulationResult,
  date: Date = new Date()
): string {
  const lines = [
    "Simulação RendaExata — Comparador Real de Renda Fixa (Pós-IR e IPCA)",
    `Data: ${dateFormatter.format(date)}`,
    "",
    "PARÂMETROS",
    `• Valor inicial: ${formatBRL(input.valorInicial)}`,
    `• Aporte mensal: ${formatBRL(input.aporteMensal)}`,
    `• Prazo: ${formatDaysLabel(result.diasCorridos)} corridos (~${formatDaysLabel(result.diasUteis)} úteis)`,
    `• CDI estimado: ${formatPercent(input.cdiAnual)} a.a. | IPCA estimado: ${formatPercent(input.ipcaAnual)} a.a. (acumulado: ${formatPercent(result.inflacaoAcumuladaPct)})`,
    "",
    "COMPARATIVO FINAL",
  ];

  for (const t of result.titulos) {
    const cfg = input.titulos.find((x) => x.id === t.id)!;
    const tag = t.isVencedor ? " [VENCEDOR]" : "";
    lines.push(
      `• ${t.nome} (${formatTituloRateLabel(cfg)}${t.isentoIR ? ", isento" : ""})${tag}: Bruto ${formatBRL(t.saldoBruto)} | Impostos ${formatBRL(t.totalImpostos)} | Líquido ${formatBRL(t.saldoLiquidoNominal)} | Líquido Real ${formatBRL(t.saldoLiquidoReal)} (${formatPercent(t.taxaRealLiquidaAnual)} a.a. real)`
    );
  }

  lines.push("");
  if (result.destaqueEquivalencia.tipo === "CDB_PARA_EMPATE_ISENTO") {
    lines.push(
      `• Equivalência: para empatar com ${result.destaqueEquivalencia.tituloReferenciaNome} (${result.destaqueEquivalencia.tituloReferenciaTaxaLabel}) em ${formatDaysLabel(result.diasCorridos)}, um CDB tributado precisa render ${formatPercent(result.destaqueEquivalencia.equivalentePctCdi)} do CDI (${formatPercent(result.destaqueEquivalencia.equivalenteAnualPct)} a.a.).`
    );
  } else {
    lines.push(
      `• Equivalência: para empatar com ${result.destaqueEquivalencia.tituloReferenciaNome} (${result.destaqueEquivalencia.tituloReferenciaTaxaLabel}) em ${formatDaysLabel(result.diasCorridos)}, uma LCI/LCA isenta precisa render ${formatPercent(result.destaqueEquivalencia.equivalentePctCdi)} do CDI (${formatPercent(result.destaqueEquivalencia.equivalenteAnualPct)} a.a.).`
    );
  }

  lines.push(
    "",
    `Resultado educativo, não é recomendação financeira. Regras de IR e IOF revisadas em 2026.`,
    `Refaça a simulação: ${RENDA_FIXA_URL}`
  );

  return lines.join("\n");
}

export function buildRendaFixaCsv(result: RendaFixaSimulationResult): string {
  const header = [
    "Título",
    "Taxa Bruta (% a.a.)",
    "Isento de IR/IOF",
    "Total Aportado",
    "Saldo Bruto",
    "IOF",
    "IR",
    "Total Impostos",
    "Saldo Líquido Nominal",
    "Taxa Líquida Efetiva (% a.a.)",
    "Saldo Líquido Real (IPCA)",
    "Ganho Real acima do IPCA",
    "Taxa Real Líquida (% a.a.)",
    "CDB Equiv. (% CDI)",
    "LCI/LCA Equiv. (% CDI)",
    "Vencedor",
  ];

  const rows = result.titulos.map((t) =>
    [
      t.nome,
      csvNumber(t.taxaAnualBruta),
      t.isentoIR ? "Sim" : "Não",
      csvNumber(t.totalAportado),
      csvNumber(t.saldoBruto),
      csvNumber(t.totalIOF),
      csvNumber(t.totalIR),
      csvNumber(t.totalImpostos),
      csvNumber(t.saldoLiquidoNominal),
      csvNumber(t.taxaAnualLiquidaEfetiva),
      csvNumber(t.saldoLiquidoReal),
      csvNumber(t.ganhoRealAcimaIPCA),
      csvNumber(t.taxaRealLiquidaAnual),
      t.cdbEquivalentePctCdi !== null ? csvNumber(t.cdbEquivalentePctCdi) : "",
      t.lciEquivalentePctCdi !== null ? csvNumber(t.lciEquivalentePctCdi) : "",
      t.isVencedor ? "Sim" : "Não",
    ].join(";")
  );

  return [header.join(";"), ...rows].join("\r\n");
}
