export type AmortizationSystem = "SAC" | "PRICE";
export type AmortizationStrategy = "REDUZIR_PRAZO" | "REDUZIR_PARCELA";
export type VerdictWinner = "AMORTIZAR" | "INVESTIR" | "EMPATE";

export interface SimulationInput {
  saldoDevedorAtual: number;
  prazoRestante: number;
  taxaJurosAnual: number;
  sistemaAmortizacao: AmortizationSystem;
  aporteExtraMensal: number;
  aporteExtraUnico: number;
  estrategiaAmortizacao: AmortizationStrategy;
  rentabilidadeAnual: number;
  comImpostoRenda: boolean;
}

export interface MonthlyRow {
  mes: number;
  ano: number;
  // Cenário Base
  parcelaBase: number;
  jurosBase: number;
  amortizacaoBase: number;
  saldoDevedorBase: number;
  // Cenário Amortizar
  parcelaAmortizado: number;
  jurosAmortizado: number;
  amortizacaoAmortizado: number;
  aporteExtraAplicado: number;
  saldoDevedorAmortizado: number;
  saldoLiquidoReinvestidoAmortizar: number;
  // Cenário Investir
  totalAportadoInvestimento: number;
  saldoBrutoInvestido: number;
  saldoLiquidoInvestido: number;
  rendimentoLiquidoAcumulado: number;
}

export interface SimulationResult {
  taxaMensalFinanciamento: number;
  taxaMensalInvestimento: number;
  totalJurosBase: number;
  totalPagoBase: number;
  totalJurosAmortizado: number;
  totalPagoAmortizado: number;
  economiaJuros: number;
  mesesBase: number;
  mesesAmortizado: number;
  mesesEconomizados: number;
  totalAportadoInvestimento: number;
  saldoBrutoInvestidoFinal: number;
  saldoLiquidoInvestidoFinal: number;
  rendimentoLiquidoInvestido: number;
  patrimonioLiquidoAmortizarFinal: number;
  totalImpostoRendaPago: number;
  mesSuperacao: number | null;
  vencedor: VerdictWinner;
  diferencaReais: number;
  parcelaInicialBase: number;
  parcelaInicialAmortizada: number;
  seriesMensal: MonthlyRow[];
}

export const DEFAULT_SIMULATION_INPUT: SimulationInput = {
  saldoDevedorAtual: 250000,
  prazoRestante: 300,
  taxaJurosAnual: 10.5,
  sistemaAmortizacao: "SAC",
  aporteExtraMensal: 1000,
  aporteExtraUnico: 0,
  estrategiaAmortizacao: "REDUZIR_PRAZO",
  rentabilidadeAnual: 12.0,
  comImpostoRenda: true,
};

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
 * Converte meses de aplicação em dias corridos (ano de 365 dias).
 * Ex.: 6 meses ≈ 183 dias, 12 meses = 365 dias, 24 meses = 730 dias.
 */
export function monthsToCalendarDays(months: number): number {
  return Math.round((months * 365) / 12);
}

/**
 * Calcula a prestação fixa (PMT) na Tabela Price.
 */
export function calculatePricePayment(
  balance: number,
  monthlyRate: number,
  months: number
): number {
  if (balance <= 0 || months <= 0) return 0;
  if (monthlyRate <= 0) return balance / months;
  const factor = Math.pow(1 + monthlyRate, months);
  return (balance * (monthlyRate * factor)) / (factor - 1);
}

interface InvestmentTranche {
  mes: number;
  valor: number;
}

const EPSILON = 1e-6;

function evaluateTranches(
  tranches: InvestmentTranche[],
  currentMes: number,
  taxaMensalInv: number,
  comImpostoRenda: boolean
): { aportado: number; bruto: number; liquido: number; imposto: number } {
  let aportado = 0;
  let bruto = 0;
  let liquido = 0;
  let imposto = 0;

  for (let i = 0; i < tranches.length; i++) {
    const tranche = tranches[i];
    const idadeMeses = currentMes - tranche.mes;
    const valorBruto = tranche.valor * Math.pow(1 + taxaMensalInv, idadeMeses);
    const rendimento = Math.max(0, valorBruto - tranche.valor);
    const aliquota = comImpostoRenda
      ? getRegressiveIRRate(monthsToCalendarDays(idadeMeses))
      : 0;
    const impostoTranche = rendimento * aliquota;
    const valorLiquido = valorBruto - impostoTranche;

    aportado += tranche.valor;
    bruto += valorBruto;
    liquido += valorLiquido;
    imposto += impostoTranche;
  }

  return { aportado, bruto, liquido, imposto };
}

/**
 * Simula mês a mês os cenários Base, Amortizar e Investir com equivalência de fluxo de caixa.
 */
export function simulateComparison(input: SimulationInput): SimulationResult {
  const saldoInicial = Math.max(0, input.saldoDevedorAtual);
  const prazo = Math.min(600, Math.max(1, Math.round(input.prazoRestante)));
  const aporteMensal = Math.max(0, input.aporteExtraMensal);
  const aporteUnico = Math.max(0, input.aporteExtraUnico);

  const taxaMensalFin = annualToMonthlyRate(input.taxaJurosAnual);
  const taxaMensalInv = annualToMonthlyRate(input.rentabilidadeAnual);

  const sacAmortBaseConst = saldoInicial / prazo;
  const pricePmtBaseConst = calculatePricePayment(saldoInicial, taxaMensalFin, prazo);

  let saldoBase = saldoInicial;
  let totalJurosBase = 0;
  let totalPagoBase = 0;

  let saldoAmort = Math.max(0, saldoInicial - aporteUnico);
  let totalJurosAmortizado = 0;
  let totalPagoAmortizado = aporteUnico > saldoInicial ? saldoInicial : aporteUnico;
  let mesesAmortizado = 0;

  const tranches: InvestmentTranche[] = [];
  if (aporteUnico > 0) {
    tranches.push({ mes: 0, valor: aporteUnico });
  }

  const tranchesAmortizar: InvestmentTranche[] = [];
  const excedenteMes0 = Math.max(0, aporteUnico - saldoInicial);
  if (excedenteMes0 > EPSILON) {
    tranchesAmortizar.push({ mes: 0, valor: excedenteMes0 });
  }

  let mesSuperacao: number | null =
    aporteUnico >= saldoBase && saldoBase > 0 ? 0 : null;

  const seriesMensal: MonthlyRow[] = [
    {
      mes: 0,
      ano: 0,
      parcelaBase: 0,
      jurosBase: 0,
      amortizacaoBase: 0,
      saldoDevedorBase: saldoBase,
      parcelaAmortizado: aporteUnico > saldoInicial ? saldoInicial : aporteUnico,
      jurosAmortizado: 0,
      amortizacaoAmortizado: Math.min(saldoInicial, aporteUnico),
      aporteExtraAplicado: Math.min(saldoInicial, aporteUnico),
      saldoDevedorAmortizado: saldoAmort,
      saldoLiquidoReinvestidoAmortizar: excedenteMes0,
      totalAportadoInvestimento: aporteUnico,
      saldoBrutoInvestido: aporteUnico,
      saldoLiquidoInvestido: aporteUnico,
      rendimentoLiquidoAcumulado: 0,
    },
  ];

  let parcelaInicialBase = 0;
  let parcelaInicialAmortizada = 0;

  let saldoBrutoInvestidoFinal = aporteUnico;
  let saldoLiquidoInvestidoFinal = aporteUnico;
  let totalAportadoInvestimento = aporteUnico;
  let totalImpostoRendaPago = 0;
  let patrimonioLiquidoAmortizarFinal = excedenteMes0;

  for (let mes = 1; mes <= prazo; mes++) {
    // 1. Cenário Base
    let jurosBase = 0;
    let amortBase = 0;
    let parcelaBase = 0;

    if (saldoBase > EPSILON) {
      jurosBase = saldoBase * taxaMensalFin;
      if (input.sistemaAmortizacao === "SAC") {
        amortBase = Math.min(saldoBase, sacAmortBaseConst);
        parcelaBase = amortBase + jurosBase;
      } else {
        parcelaBase = Math.min(saldoBase + jurosBase, pricePmtBaseConst);
        amortBase = Math.max(0, parcelaBase - jurosBase);
      }
      saldoBase = Math.max(0, saldoBase - amortBase);
      if (saldoBase < EPSILON) saldoBase = 0;

      totalJurosBase += jurosBase;
      totalPagoBase += parcelaBase;
    }

    if (mes === 1) {
      parcelaInicialBase = parcelaBase;
    }

    // 2. Cenário Amortizar
    let jurosAmort = 0;
    let amortRegular = 0;
    let extraAplicado = 0;
    let parcelaAmort = 0;

    if (saldoAmort > EPSILON) {
      mesesAmortizado = mes;
      jurosAmort = saldoAmort * taxaMensalFin;
      const mesesRestantes = prazo - mes + 1;

      if (input.estrategiaAmortizacao === "REDUZIR_PRAZO") {
        if (input.sistemaAmortizacao === "SAC") {
          amortRegular = Math.min(saldoAmort, sacAmortBaseConst);
        } else {
          const pmt = Math.min(saldoAmort + jurosAmort, pricePmtBaseConst);
          amortRegular = Math.max(0, pmt - jurosAmort);
        }
      } else {
        // REDUZIR_PARCELA: recalcula a parcela regular para o saldo atual no prazo restante
        if (input.sistemaAmortizacao === "SAC") {
          amortRegular = saldoAmort / mesesRestantes;
        } else {
          const pmtRecalculada = calculatePricePayment(
            saldoAmort,
            taxaMensalFin,
            mesesRestantes
          );
          amortRegular = Math.max(0, Math.min(saldoAmort, pmtRecalculada - jurosAmort));
        }
      }

      const saldoAposRegular = Math.max(0, saldoAmort - amortRegular);
      extraAplicado = Math.min(saldoAposRegular, aporteMensal);
      const amortTotalMes = amortRegular + extraAplicado;

      parcelaAmort = jurosAmort + amortTotalMes;
      saldoAmort = Math.max(0, saldoAmort - amortTotalMes);
      if (saldoAmort < EPSILON) saldoAmort = 0;

      totalJurosAmortizado += jurosAmort;
      totalPagoAmortizado += parcelaAmort;
    }

    if (mes === 1) {
      parcelaInicialAmortizada = parcelaAmort;
    }

    // Equivalência de fluxo de caixa: sobra do Cenário Amortizar é reinvestida na mesma taxa
    const desembolsoReferencia = parcelaBase + aporteMensal;
    const sobraAmortizar = Math.max(0, desembolsoReferencia - parcelaAmort);
    if (sobraAmortizar > EPSILON) {
      tranchesAmortizar.push({ mes, valor: sobraAmortizar });
    }

    const amortInvMes = evaluateTranches(
      tranchesAmortizar,
      mes,
      taxaMensalInv,
      input.comImpostoRenda
    );
    patrimonioLiquidoAmortizarFinal = amortInvMes.liquido;

    // 3. Cenário Investir
    if (aporteMensal > 0) {
      tranches.push({ mes, valor: aporteMensal });
    }

    const invMes = evaluateTranches(
      tranches,
      mes,
      taxaMensalInv,
      input.comImpostoRenda
    );

    totalAportadoInvestimento = invMes.aportado;
    saldoBrutoInvestidoFinal = invMes.bruto;
    saldoLiquidoInvestidoFinal = invMes.liquido;
    totalImpostoRendaPago = invMes.imposto;

    if (mesSuperacao === null && invMes.liquido >= saldoBase) {
      mesSuperacao = mes;
    }

    seriesMensal.push({
      mes,
      ano: Number((mes / 12).toFixed(2)),
      parcelaBase,
      jurosBase,
      amortizacaoBase: amortBase,
      saldoDevedorBase: saldoBase,
      parcelaAmortizado: parcelaAmort,
      jurosAmortizado: jurosAmort,
      amortizacaoAmortizado: amortRegular + extraAplicado,
      aporteExtraAplicado: extraAplicado,
      saldoDevedorAmortizado: saldoAmort,
      saldoLiquidoReinvestidoAmortizar: amortInvMes.liquido,
      totalAportadoInvestimento: invMes.aportado,
      saldoBrutoInvestido: invMes.bruto,
      saldoLiquidoInvestido: invMes.liquido,
      rendimentoLiquidoAcumulado: invMes.liquido - invMes.aportado,
    });
  }

  const economiaJuros = Math.max(0, totalJurosBase - totalJurosAmortizado);
  const mesesEconomizados = Math.max(0, prazo - mesesAmortizado);
  const rendimentoLiquidoInvestido = Math.max(
    0,
    saldoLiquidoInvestidoFinal - totalAportadoInvestimento
  );

  let vencedor: VerdictWinner = "EMPATE";
  let diferencaReais = 0;

  if (
    (aporteMensal === 0 && aporteUnico === 0) ||
    Math.abs(patrimonioLiquidoAmortizarFinal - saldoLiquidoInvestidoFinal) < 1
  ) {
    vencedor = "EMPATE";
    diferencaReais = 0;
  } else if (patrimonioLiquidoAmortizarFinal > saldoLiquidoInvestidoFinal) {
    vencedor = "AMORTIZAR";
    diferencaReais =
      patrimonioLiquidoAmortizarFinal - saldoLiquidoInvestidoFinal;
  } else {
    vencedor = "INVESTIR";
    diferencaReais =
      saldoLiquidoInvestidoFinal - patrimonioLiquidoAmortizarFinal;
  }

  return {
    taxaMensalFinanciamento: taxaMensalFin,
    taxaMensalInvestimento: taxaMensalInv,
    totalJurosBase,
    totalPagoBase,
    totalJurosAmortizado,
    totalPagoAmortizado,
    economiaJuros,
    mesesBase: prazo,
    mesesAmortizado,
    mesesEconomizados,
    totalAportadoInvestimento,
    saldoBrutoInvestidoFinal,
    saldoLiquidoInvestidoFinal,
    rendimentoLiquidoInvestido,
    patrimonioLiquidoAmortizarFinal,
    totalImpostoRendaPago,
    mesSuperacao,
    vencedor,
    diferencaReais,
    parcelaInicialBase,
    parcelaInicialAmortizada,
    seriesMensal,
  };
}
