export type TipoAtivo = "ACAO" | "FII";
export type ModoDividendo = "VALOR" | "DY";
export type ValuationStatus = "COM_MARGEM" | "ACIMA_DO_TETO" | "INDISPONIVEL";

export interface PrecoTetoInput {
  tipoAtivo: TipoAtivo;
  cotacaoAtual: number;
  modoDividendo: ModoDividendo;
  dividendoAnual: number;
  dyEsperado: number;
  lpa: number;
  vpa: number;
  dyMinimoBazin: number;
  cotasIniciais: number;
  aporteMensal: number;
  prazoMeses: number;
}

export interface SnowballRow {
  mes: number;
  ano: number;
  cotasInicioMes: number;
  dividendosMes: number;
  novasCotasTotal: number;
  novasCotasPorDividendos: number;
  cotasFimMes: number;
  caixaResidual: number;
  totalAportado: number;
  dividendosAcumulados: number;
  patrimonioTotal: number;
  atingiuMagicNumber: boolean;
}

export interface PrecoTetoResult {
  dividendoAnualPorCota: number;
  dividendoMensalPorCota: number;
  dyAtualPercent: number;
  precoTetoBazin: number | null;
  margemSegurancaBazin: number | null;
  upsideBazin: number | null;
  statusBazin: ValuationStatus;
  precoJustoGraham: number | null;
  margemSegurancaGraham: number | null;
  upsideGraham: number | null;
  statusGraham: ValuationStatus;
  magicNumber: number | null;
  patrimonioMagicNumber: number | null;
  cotasFaltantesMagicNumber: number | null;
  mesPontoVirada: number | null;
  pontoViradaDentroDoPrazo: boolean;
  cotasIniciaisEfetivas: number;
  cotasFinais: number;
  rendaPassivaMensalInicial: number;
  rendaPassivaMensalFinal: number;
  dividendosAcumuladosFinal: number;
  totalAportadoFinal: number;
  patrimonioFinal: number;
  cotasCompradasPorDividendosNoUltimoMes: number;
  seriesMensal: SnowballRow[];
}

export const DEFAULT_PRECO_TETO_INPUT: PrecoTetoInput = {
  tipoAtivo: "ACAO",
  cotacaoAtual: 32.5,
  modoDividendo: "VALOR",
  dividendoAnual: 2.6,
  dyEsperado: 8.0,
  lpa: 4.5,
  vpa: 22.0,
  dyMinimoBazin: 6.0,
  cotasIniciais: 100,
  aporteMensal: 500,
  prazoMeses: 120,
};

export const DEFAULT_FII_PRESET: PrecoTetoInput = {
  tipoAtivo: "FII",
  cotacaoAtual: 100.0,
  modoDividendo: "VALOR",
  dividendoAnual: 10.8,
  dyEsperado: 10.8,
  lpa: 0,
  vpa: 0,
  dyMinimoBazin: 8.0,
  cotasIniciais: 20,
  aporteMensal: 500,
  prazoMeses: 120,
};

/**
 * Método Décio Bazin: Preço Teto = Dividendo Anual por Ação / DY Mínimo Desejado.
 * Padrão clássico: DY mínimo de 6% a.a.
 */
export function calculateBazinPrice(
  annualDividend: number,
  targetDyPercent: number
): number | null {
  if (
    !Number.isFinite(annualDividend) ||
    !Number.isFinite(targetDyPercent) ||
    annualDividend <= 0 ||
    targetDyPercent <= 0
  ) {
    return null;
  }
  return annualDividend / (targetDyPercent / 100);
}

/**
 * Fórmula de Benjamin Graham (para Ações):
 * Preço Justo = √(22,5 × LPA × VPA)
 * (Onde 22,5 = P/L máximo de 15 × P/VP máximo de 1,5).
 */
export function calculateGrahamPrice(lpa: number, vpa: number): number | null {
  if (
    !Number.isFinite(lpa) ||
    !Number.isFinite(vpa) ||
    lpa <= 0 ||
    vpa <= 0
  ) {
    return null;
  }
  return Math.sqrt(22.5 * lpa * vpa);
}

/**
 * Margem de Segurança (%) clássica (Graham/Buffett):
 * ((Preço Teto ou Justo − Cotação Atual) / Preço Teto ou Justo) × 100
 * Positiva = ativo negociado abaixo do preço teto/justo.
 * Negativa = ativo negociado acima do preço teto/justo.
 */
export function calculateMarginOfSafety(
  currentPrice: number,
  fairOrCeilingPrice: number | null
): number | null {
  if (
    fairOrCeilingPrice === null ||
    !Number.isFinite(fairOrCeilingPrice) ||
    !Number.isFinite(currentPrice) ||
    fairOrCeilingPrice <= 0 ||
    currentPrice <= 0
  ) {
    return null;
  }
  return ((fairOrCeilingPrice - currentPrice) / fairOrCeilingPrice) * 100;
}

/**
 * Potencial de valorização até o preço teto/justo (%):
 * ((Preço Teto ou Justo / Cotação Atual) − 1) × 100
 */
export function calculateUpsidePercent(
  currentPrice: number,
  fairOrCeilingPrice: number | null
): number | null {
  if (
    fairOrCeilingPrice === null ||
    !Number.isFinite(fairOrCeilingPrice) ||
    !Number.isFinite(currentPrice) ||
    fairOrCeilingPrice <= 0 ||
    currentPrice <= 0
  ) {
    return null;
  }
  return (fairOrCeilingPrice / currentPrice - 1) * 100;
}

/**
 * Magic Number (Efeito Bola de Neve):
 * Quantidade mínima de cotas/ações cujos dividendos mensais compram
 * ao menos 1 nova cota/ação sozinhos (sem depender de aporte mensal).
 */
export function calculateMagicNumber(
  currentPrice: number,
  monthlyDividendPerShare: number
): number | null {
  if (
    !Number.isFinite(currentPrice) ||
    !Number.isFinite(monthlyDividendPerShare) ||
    currentPrice <= 0 ||
    monthlyDividendPerShare <= 0
  ) {
    return null;
  }
  return Math.ceil(currentPrice / monthlyDividendPerShare);
}

function resolveStatus(margin: number | null): ValuationStatus {
  if (margin === null) return "INDISPONIVEL";
  return margin >= 0 ? "COM_MARGEM" : "ACIMA_DO_TETO";
}

const MAX_TURNING_POINT_MONTHS = 600;

/**
 * Executa o cálculo de Preço Teto (Bazin), Preço Justo (Graham para Ações),
 * Margem de Segurança, Magic Number e simulação mês a mês do Efeito Bola de Neve.
 */
export function simulatePrecoTeto(input: PrecoTetoInput): PrecoTetoResult {
  const cotacaoAtual = Math.max(
    0,
    Number.isFinite(input.cotacaoAtual) ? input.cotacaoAtual : 0
  );
  const dyMinimoBazin = Math.max(
    0,
    Number.isFinite(input.dyMinimoBazin) ? input.dyMinimoBazin : 0
  );
  const cotasIniciaisEfetivas = Math.max(
    0,
    Math.floor(Number.isFinite(input.cotasIniciais) ? input.cotasIniciais : 0)
  );
  const aporteMensal = Math.max(
    0,
    Number.isFinite(input.aporteMensal) ? input.aporteMensal : 0
  );
  const prazoMeses = Math.min(
    360,
    Math.max(
      12,
      Math.round(Number.isFinite(input.prazoMeses) ? input.prazoMeses : 120)
    )
  );

  const dividendoAnualPorCota =
    input.modoDividendo === "VALOR"
      ? Math.max(0, Number.isFinite(input.dividendoAnual) ? input.dividendoAnual : 0)
      : cotacaoAtual *
        (Math.max(0, Number.isFinite(input.dyEsperado) ? input.dyEsperado : 0) /
          100);

  const dividendoMensalPorCota = dividendoAnualPorCota / 12;
  const dyAtualPercent =
    cotacaoAtual > 0 ? (dividendoAnualPorCota / cotacaoAtual) * 100 : 0;

  // Bazin
  const precoTetoBazin = calculateBazinPrice(
    dividendoAnualPorCota,
    dyMinimoBazin
  );
  const margemSegurancaBazin = calculateMarginOfSafety(
    cotacaoAtual,
    precoTetoBazin
  );
  const upsideBazin = calculateUpsidePercent(cotacaoAtual, precoTetoBazin);
  const statusBazin = resolveStatus(margemSegurancaBazin);

  // Graham (somente para Ações)
  const precoJustoGraham =
    input.tipoAtivo === "ACAO" ? calculateGrahamPrice(input.lpa, input.vpa) : null;
  const margemSegurancaGraham = calculateMarginOfSafety(
    cotacaoAtual,
    precoJustoGraham
  );
  const upsideGraham = calculateUpsidePercent(cotacaoAtual, precoJustoGraham);
  const statusGraham = resolveStatus(margemSegurancaGraham);

  // Magic Number
  const magicNumber = calculateMagicNumber(
    cotacaoAtual,
    dividendoMensalPorCota
  );
  const patrimonioMagicNumber =
    magicNumber !== null && cotacaoAtual > 0 ? magicNumber * cotacaoAtual : null;
  const cotasFaltantesMagicNumber =
    magicNumber !== null ? Math.max(0, magicNumber - cotasIniciaisEfetivas) : null;

  // Simulação Bola de Neve mês a mês
  const EPS = 1e-9;
  let cotas = cotasIniciaisEfetivas;
  let caixaResidual = 0;
  let totalAportado = cotasIniciaisEfetivas * cotacaoAtual;
  let dividendosAcumulados = 0;

  let mesPontoVirada: number | null =
    cotacaoAtual > 0 &&
    dividendoMensalPorCota > 0 &&
    cotas * dividendoMensalPorCota + EPS >= cotacaoAtual
      ? 0
      : null;

  const seriesMensal: SnowballRow[] = [
    {
      mes: 0,
      ano: 0,
      cotasInicioMes: cotas,
      dividendosMes: cotas * dividendoMensalPorCota,
      novasCotasTotal: 0,
      novasCotasPorDividendos:
        cotacaoAtual > 0
          ? Math.floor((cotas * dividendoMensalPorCota + EPS) / cotacaoAtual)
          : 0,
      cotasFimMes: cotas,
      caixaResidual: 0,
      totalAportado,
      dividendosAcumulados: 0,
      patrimonioTotal: totalAportado,
      atingiuMagicNumber: mesPontoVirada === 0,
    },
  ];

  const maxSimMonths = Math.max(prazoMeses, MAX_TURNING_POINT_MONTHS);

  for (let mes = 1; mes <= maxSimMonths; mes++) {
    const cotasInicioMes = cotas;
    const dividendosMes = cotasInicioMes * dividendoMensalPorCota;

    if (
      mesPontoVirada === null &&
      cotacaoAtual > 0 &&
      dividendoMensalPorCota > 0 &&
      dividendosMes + EPS >= cotacaoAtual
    ) {
      mesPontoVirada = mes;
    }

    const caixaDisponivel = caixaResidual + dividendosMes + aporteMensal;
    const novasCotasTotal =
      cotacaoAtual > 0 ? Math.floor((caixaDisponivel + EPS) / cotacaoAtual) : 0;
    const novasCotasPorDividendos =
      cotacaoAtual > 0 ? Math.floor((dividendosMes + EPS) / cotacaoAtual) : 0;

    caixaResidual = Math.max(0, caixaDisponivel - novasCotasTotal * cotacaoAtual);
    cotas = cotasInicioMes + novasCotasTotal;
    totalAportado += aporteMensal;
    dividendosAcumulados += dividendosMes;
    const patrimonioTotal = cotas * cotacaoAtual + caixaResidual;

    if (mes <= prazoMeses) {
      seriesMensal.push({
        mes,
        ano: Number((mes / 12).toFixed(2)),
        cotasInicioMes,
        dividendosMes,
        novasCotasTotal,
        novasCotasPorDividendos,
        cotasFimMes: cotas,
        caixaResidual,
        totalAportado,
        dividendosAcumulados,
        patrimonioTotal,
        atingiuMagicNumber: mesPontoVirada !== null && mes >= mesPontoVirada,
      });
    }

    // Se já passamos do prazo e já achamos o ponto de virada (ou é impossível evoluir), encerramos
    if (
      mes >= prazoMeses &&
      (mesPontoVirada !== null ||
        cotacaoAtual <= 0 ||
        dividendoMensalPorCota <= 0 ||
        (aporteMensal <= 0 && novasCotasTotal === 0 && caixaResidual < cotacaoAtual))
    ) {
      break;
    }
  }

  const lastRow = seriesMensal[seriesMensal.length - 1];
  const rendaPassivaMensalInicial =
    cotasIniciaisEfetivas * dividendoMensalPorCota;
  const rendaPassivaMensalFinal = lastRow.cotasFimMes * dividendoMensalPorCota;
  const cotasCompradasPorDividendosNoUltimoMes =
    cotacaoAtual > 0
      ? Math.floor((rendaPassivaMensalFinal + EPS) / cotacaoAtual)
      : 0;

  return {
    dividendoAnualPorCota,
    dividendoMensalPorCota,
    dyAtualPercent,
    precoTetoBazin,
    margemSegurancaBazin,
    upsideBazin,
    statusBazin,
    precoJustoGraham,
    margemSegurancaGraham,
    upsideGraham,
    statusGraham,
    magicNumber,
    patrimonioMagicNumber,
    cotasFaltantesMagicNumber,
    mesPontoVirada,
    pontoViradaDentroDoPrazo:
      mesPontoVirada !== null && mesPontoVirada <= prazoMeses,
    cotasIniciaisEfetivas,
    cotasFinais: lastRow.cotasFimMes,
    rendaPassivaMensalInicial,
    rendaPassivaMensalFinal,
    dividendosAcumuladosFinal: lastRow.dividendosAcumulados,
    totalAportadoFinal: lastRow.totalAportado,
    patrimonioFinal: lastRow.patrimonioTotal,
    cotasCompradasPorDividendosNoUltimoMes,
    seriesMensal,
  };
}
