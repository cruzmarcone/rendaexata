const brlFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const brlCompactFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  notation: "compact",
  maximumFractionDigits: 1,
});

const percentFormatter = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatBRL(value: number): string {
  if (!Number.isFinite(value)) return "R$ 0,00";
  return brlFormatter.format(value);
}

export function formatInteger(value: number): string {
  if (!Number.isFinite(value)) return "0";
  return new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

export function formatDaysLabel(days: number): string {
  const d = Math.max(0, Math.round(days));
  return `${formatInteger(d)} ${d === 1 ? "dia" : "dias"}`;
}

export function formatBRLCompact(value: number): string {
  if (!Number.isFinite(value)) return "R$ 0";
  return brlCompactFormatter.format(value);
}

export function formatPercent(value: number, fractionDigits = 2): string {
  const formatter =
    fractionDigits === 2
      ? percentFormatter
      : new Intl.NumberFormat("pt-BR", {
          minimumFractionDigits: fractionDigits,
          maximumFractionDigits: fractionDigits,
        });
  return `${formatter.format(Number.isFinite(value) ? value : 0)}%`;
}

export function formatMonthsAsYearsAndMonths(totalMonths: number): string {
  const months = Math.max(0, Math.round(totalMonths));
  const years = Math.floor(months / 12);
  const remMonths = months % 12;

  if (years === 0) {
    return `${remMonths} ${remMonths === 1 ? "mês" : "meses"}`;
  }
  if (remMonths === 0) {
    return `${years} ${years === 1 ? "ano" : "anos"}`;
  }
  return `${years} ${years === 1 ? "ano" : "anos"} e ${remMonths} ${
    remMonths === 1 ? "mês" : "meses"
  }`;
}

/**
 * Formata um valor numérico para exibição em input com máscara BRL (sem prefixo R$ duplicado).
 */
export function formatCurrencyInput(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return "0,00";
  return new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Converte string digitada no input monetário (ex: "250.000,00" ou "250000") em número em reais.
 */
export function parseCurrencyInput(raw: string): number {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return 0;
  return Number(digits) / 100;
}
