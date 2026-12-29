/**
 * Utilitários compartilhados de conversão de taxas e tributação de Renda Fixa no Brasil.
 * Regras tributárias (IR regressivo e IOF — Decreto 6.306/2007) revisadas em 2026.
 */

/**
 * Converte taxa de juros anual (% a.a.) para taxa mensal equivalente composta.
 * Fórmula: (1 + taxa_anual)^(1/12) - 1
 */
export function annualToMonthlyRate(annualRatePercent: number): number {
  if (!Number.isFinite(annualRatePercent) || annualRatePercent <= 0) {
    return 0;
  }
  return Math.pow(1 + annualRatePercent / 100, 1 / 12) - 1;
}

/**
 * Converte taxa de juros anual (% a.a.) para taxa diária útil equivalente (base 252 dias úteis/ano).
 * Fórmula: (1 + taxa_anual)^(1/252) - 1
 */
export function annualToBusinessDailyRate(annualRatePercent: number): number {
  if (!Number.isFinite(annualRatePercent) || annualRatePercent <= 0) {
    return 0;
  }
  return Math.pow(1 + annualRatePercent / 100, 1 / 252) - 1;
}

/**
 * Converte taxa de juros anual (% a.a.) para taxa diária corrida equivalente (base 365 dias corridos/ano).
 * Fórmula: (1 + taxa_anual)^(1/365) - 1
 */
export function annualToCalendarDailyRate(annualRatePercent: number): number {
  if (!Number.isFinite(annualRatePercent) || annualRatePercent <= 0) {
    return 0;
  }
  return Math.pow(1 + annualRatePercent / 100, 1 / 365) - 1;
}

/**
 * Converte um percentual do CDI (% do CDI) para taxa anual efetiva (% a.a.)
 * segundo a convenção brasileira de capitalização diária B3/ANBIMA (252 dias úteis/ano).
 * r_anual = (1 + ((1 + CDI)^(1/252) - 1) * (pct / 100))^252 - 1
 */
export function cdiPercentToAnnualRatePercent(
  cdiAnnualPercent: number,
  percentOfCdi: number
): number {
  if (
    !Number.isFinite(cdiAnnualPercent) ||
    !Number.isFinite(percentOfCdi) ||
    cdiAnnualPercent <= 0 ||
    percentOfCdi <= 0
  ) {
    return 0;
  }
  const cdiDaily = annualToBusinessDailyRate(cdiAnnualPercent);
  const titleDaily = cdiDaily * (percentOfCdi / 100);
  return (Math.pow(1 + titleDaily, 252) - 1) * 100;
}

/**
 * Inverso exato da convenção B3/ANBIMA (252 dias úteis/ano):
 * converte uma taxa anual efetiva (% a.a.) no percentual equivalente do CDI.
 */
export function annualRatePercentToCdiPercent(
  annualRatePercent: number,
  cdiAnnualPercent: number
): number {
  if (
    !Number.isFinite(annualRatePercent) ||
    !Number.isFinite(cdiAnnualPercent) ||
    annualRatePercent <= 0 ||
    cdiAnnualPercent <= 0
  ) {
    return 0;
  }
  const cdiDaily = annualToBusinessDailyRate(cdiAnnualPercent);
  if (cdiDaily <= 0) return 0;
  const titleDaily = annualToBusinessDailyRate(annualRatePercent);
  return (titleDaily / cdiDaily) * 100;
}

/**
 * Converte meses de aplicação em dias corridos (ano de 365 dias).
 * Ex.: 6 meses ≈ 183 dias, 12 meses = 365 dias, 24 meses = 730 dias.
 */
export function monthsToCalendarDays(months: number): number {
  return Math.round((months * 365) / 12);
}

/**
 * Converte dias corridos em estimativa de dias úteis (convenção 252/365).
 */
export function calendarDaysToBusinessDays(calendarDays: number): number {
  if (!Number.isFinite(calendarDays) || calendarDays <= 0) return 0;
  return Math.round((calendarDays * 252) / 365);
}

/**
 * Retorna a alíquota da Tabela Regressiva de IR para Renda Fixa no Brasil.
 * - Até 180 dias: 22,5%
 * - De 181 a 360 dias: 20,0%
 * - De 361 a 720 dias: 17,5%
 * - Acima de 720 dias: 15,0%
 */
export function getRegressiveIRRate(days: number): number {
  if (days <= 180) return 0.225;
  if (days <= 360) return 0.2;
  if (days <= 720) return 0.175;
  return 0.15;
}

/**
 * Tabela regressiva oficial do IOF sobre rendimentos de Renda Fixa (Decreto nº 6.306/2007).
 * Índice 0 corresponde ao 1º dia corrido (96%), índice 28 ao 29º dia corrido (3%).
 * A partir do 30º dia corrido a alíquota é 0%.
 */
export const IOF_TABLE_PERCENT: ReadonlyArray<number> = [
  96, 93, 90, 86, 83, 80, 76, 73, 70, 66,
  63, 60, 56, 53, 50, 46, 43, 40, 36, 33,
  30, 26, 23, 20, 16, 13, 10, 6, 3,
];

/**
 * Retorna a alíquota decimal de IOF (0 a 0.96) para o número de dias corridos informado.
 * Para dia <= 0 ou >= 30 retorna 0.
 */
export function getIOFRate(days: number): number {
  if (!Number.isFinite(days) || days <= 0 || days >= 30) {
    return 0;
  }
  const dayInt = Math.floor(days);
  if (dayInt <= 0 || dayInt >= 30) return 0;
  return IOF_TABLE_PERCENT[dayInt - 1] / 100;
}
