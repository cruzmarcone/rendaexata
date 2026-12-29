import {
  annualRatePercentToCdiPercent,
  annualToBusinessDailyRate,
  annualToCalendarDailyRate,
  annualToMonthlyRate,
  calendarDaysToBusinessDays,
  cdiPercentToAnnualRatePercent,
  getIOFRate,
  getRegressiveIRRate,
  monthsToCalendarDays,
} from "./tax";

export {
  annualRatePercentToCdiPercent,
  annualToBusinessDailyRate,
  annualToCalendarDailyRate,
  annualToMonthlyRate,
  calendarDaysToBusinessDays,
  cdiPercentToAnnualRatePercent,
  getIOFRate,
  getRegressiveIRRate,
  monthsToCalendarDays,
};

export type PrazoUnidade = "MESES" | "DIAS";
export type TituloModalidade = "POS_CDI" | "IPCA_MAIS" | "PREFIXADO";
export type TituloId = "titulo_1" | "titulo_2" | "titulo_3";

export interface TituloConfig {
  id: TituloId;
  nome: string;
  modalidade: TituloModalidade;
  taxa: number;
  isentoIR: boolean;
  ativo: boolean;
  cor: string;
}

export interface RendaFixaInput {
  valorInicial: number;
  aporteMensal: number;
  prazo: number;
  unidadePrazo: PrazoUnidade;
  cdiAnual: number;
  ipcaAnual: number;
  titulos: [TituloConfig, TituloConfig, TituloConfig];
}

export interface TitleTaxBreakdown {
  rendimentoBruto: number;
  aliquotaIOF: number;
  iof: number;
  aliquotaIR: number;
  ir: number;
  totalImpostos: number;
  liquido: number;
}

export interface EquivalentRateResult {
  annualRatePercent: number;
  percentOfCdi: number;
}

export interface TituloResult {
  id: TituloId;
  nome: string;
  modalidade: TituloModalidade;
  taxaConfigurada: number;
  isentoIR: boolean;
  cor: string;
  taxaAnualBruta: number;
  taxaMensalBruta: number;
  taxaDiariaUtilBruta: number;
  taxaDiariaCorridaBruta: number;
  totalAportado: number;
  saldoBruto: number;
  rendimentoBruto: number;
  totalIOF: number;
  totalIR: number;
  totalImpostos: number;
  aliquotaIOFInicial: number;
  aliquotaIRInicial: number;
  aliquotaEfetivaImpostos: number;
  saldoLiquidoNominal: number;
  rendimentoLiquidoNominal: number;
  taxaAnualLiquidaEfetiva: number;
  saldoLiquidoReal: number;
  totalAportadoCorrigidoIPCA: number;
  ganhoRealAcimaIPCA: number;
  taxaRealLiquidaAnual: number;
  rentabilidadeRealPeriodoPct: number;
  cdbEquivalentePctCdi: number | null;
  cdbEquivalenteAnualPct: number | null;
  lciEquivalentePctCdi: number | null;
  lciEquivalenteAnualPct: number | null;
  isVencedor: boolean;
}

export interface EvolutionPoint {
  dia: number;
  mes: number;
  label: string;
  valores: Record<
    TituloId,
    {
      liquidoNominal: number;
      liquidoReal: number;
    }
  >;
}

export interface EquivalenceHighlight {
  tipo: "CDB_PARA_EMPATE_ISENTO" | "ISENTO_PARA_EMPATE_TRIBUTADO";
  tituloReferenciaNome: string;
  tituloReferenciaTaxaLabel: string;
  equivalentePctCdi: number;
  equivalenteAnualPct: number;
  diasCorridos: number;
}

export interface RendaFixaSimulationResult {
  diasCorridos: number;
  diasUteis: number;
  mesesEquivalentes: number;
  temIOFNoPrazo: boolean;
  aliquotaIRReferencia: number;
  aliquotaIOFReferencia: number;
  fatorIPCAPeriodo: number;
  inflacaoAcumuladaPct: number;
  titulos: TituloResult[];
  vencedor: TituloResult;
  segundoColocado: TituloResult | null;
  diferencaRealParaSegundo: number;
  diferencaNominalParaSegundo: number;
  empateTecnico: boolean;
  destaqueEquivalencia: EquivalenceHighlight;
  modoSerie: "DIARIO" | "MENSAL";
  seriesEvolucao: EvolutionPoint[];
}

export const DEFAULT_RENDA_FIXA_INPUT: RendaFixaInput = {
  valorInicial: 10000,
  aporteMensal: 500,
  prazo: 24,
  unidadePrazo: "MESES",
  cdiAnual: 13.25,
  ipcaAnual: 4.5,
  titulos: [
    {
      id: "titulo_1",
      nome: "CDB",
      modalidade: "POS_CDI",
      taxa: 110,
      isentoIR: false,
      ativo: true,
      cor: "#0F172A",
    },
    {
      id: "titulo_2",
      nome: "LCI / LCA",
      modalidade: "POS_CDI",
      taxa: 92,
      isentoIR: true,
      ativo: true,
      cor: "#059669",
    },
    {
      id: "titulo_3",
      nome: "Tesouro IPCA+",
      modalidade: "IPCA_MAIS",
      taxa: 6.5,
      isentoIR: false,
      ativo: true,
      cor: "#0284C7",
    },
  ],
};

/**
 * Resolve a taxa anual bruta (% a.a.) de um título conforme sua modalidade.
 */
export function resolveAnnualGrossRatePercent(
  titulo: Pick<TituloConfig, "modalidade" | "taxa">,
  cdiAnual: number,
  ipcaAnual: number
): number {
  const cdi = Math.max(0, Number.isFinite(cdiAnual) ? cdiAnual : 0);
  const ipca = Math.max(0, Number.isFinite(ipcaAnual) ? ipcaAnual : 0);
  const taxa = Math.max(0, Number.isFinite(titulo.taxa) ? titulo.taxa : 0);

  if (titulo.modalidade === "POS_CDI") {
    return cdiPercentToAnnualRatePercent(cdi, taxa);
  }
  if (titulo.modalidade === "IPCA_MAIS") {
    return ((1 + ipca / 100) * (1 + taxa / 100) - 1) * 100;
  }
  return taxa;
}

/**
 * Calcula IOF (para prazos < 30 dias) e IR regressivo sobre o rendimento remanescente.
 * Ordem tributária oficial: primeiro desconta-se o IOF sobre o rendimento bruto;
 * em seguida incide o IR sobre o rendimento líquido de IOF.
 */
export function calculateTitleTaxes(
  grossAmount: number,
  principal: number,
  calendarDays: number,
  isentoIR: boolean
): TitleTaxBreakdown {
  const rendimentoBruto = Math.max(0, grossAmount - principal);
  if (isentoIR || rendimentoBruto <= 0) {
    return {
      rendimentoBruto,
      aliquotaIOF: 0,
      iof: 0,
      aliquotaIR: 0,
      ir: 0,
      totalImpostos: 0,
      liquido: grossAmount,
    };
  }

  const aliquotaIOF = getIOFRate(calendarDays);
  const iof = rendimentoBruto * aliquotaIOF;
  const baseIR = Math.max(0, rendimentoBruto - iof);
  const aliquotaIR = getRegressiveIRRate(calendarDays);
  const ir = baseIR * aliquotaIR;
  const totalImpostos = iof + ir;
  const liquido = grossAmount - totalImpostos;

  return {
    rendimentoBruto,
    aliquotaIOF,
    iof,
    aliquotaIR,
    ir,
    totalImpostos,
    liquido,
  };
}

/**
 * Equação de Fisher para taxa real (% a.a. ou no período):
 * r_real = (1 + r_nominal) / (1 + inflação) - 1
 */
export function calculateRealRatePercent(
  nominalRatePercent: number,
  ipcaPercent: number
): number {
  const denom = 1 + ipcaPercent / 100;
  if (!Number.isFinite(nominalRatePercent) || denom <= 0) return 0;
  return ((1 + nominalRatePercent / 100) / denom - 1) * 100;
}

/**
 * Calcula exatamente quanto um CDB tributado (IOF + IR) precisa render
 * (% a.a. e % do CDI) para entregar o mesmo valor líquido de uma LCI/LCA isenta
 * no prazo informado (em dias corridos).
 */
export function calculateEquivalentCdbForExempt(params: {
  exemptAnnualRatePercent: number;
  cdiAnnualPercent: number;
  days: number;
}): EquivalentRateResult {
  const d = Math.max(1, Math.round(params.days));
  const rIsento = Math.max(0, params.exemptAnnualRatePercent) / 100;
  if (rIsento === 0) {
    return { annualRatePercent: 0, percentOfCdi: 0 };
  }

  const tauIOF = getIOFRate(d);
  const tauIR = getRegressiveIRRate(d);
  const tauEf = tauIOF + (1 - tauIOF) * tauIR;

  // Fator isento no período
  const fatorIsento = Math.pow(1 + rIsento, d / 365);
  // 1 - tauEf = 0 nunca ocorre pois max(tauIOF)=0.96 e max(tauIR)=0.225 -> min(1-tauEf)=0.031
  const fatorCdb = 1 + (fatorIsento - 1) / (1 - tauEf);
  const annualRatePercent = (Math.pow(fatorCdb, 365 / d) - 1) * 100;
  const percentOfCdi = annualRatePercentToCdiPercent(
    annualRatePercent,
    params.cdiAnnualPercent
  );

  return { annualRatePercent, percentOfCdi };
}

/**
 * Calcula quanto uma LCI/LCA isenta precisa render (% a.a. e % do CDI)
 * para empatar com um título tributado (CDB/Tesouro) no prazo informado (aporte único).
 */
export function calculateEquivalentExemptForTaxed(params: {
  taxedAnnualRatePercent: number;
  cdiAnnualPercent: number;
  days: number;
}): EquivalentRateResult {
  const d = Math.max(1, Math.round(params.days));
  const rTrib = Math.max(0, params.taxedAnnualRatePercent) / 100;
  if (rTrib === 0) {
    return { annualRatePercent: 0, percentOfCdi: 0 };
  }

  const tauIOF = getIOFRate(d);
  const tauIR = getRegressiveIRRate(d);
  const tauEf = tauIOF + (1 - tauIOF) * tauIR;

  const fatorBruto = Math.pow(1 + rTrib, d / 365);
  const fatorLiquido = 1 + (fatorBruto - 1) * (1 - tauEf);
  const annualRatePercent = (Math.pow(fatorLiquido, 365 / d) - 1) * 100;
  const percentOfCdi = annualRatePercentToCdiPercent(
    annualRatePercent,
    params.cdiAnnualPercent
  );

  return { annualRatePercent, percentOfCdi };
}

export function formatTituloRateLabel(titulo: TituloConfig): string {
  const val = titulo.taxa.toLocaleString("pt-BR", {
    maximumFractionDigits: 2,
  });
  if (titulo.modalidade === "POS_CDI") return `${val}% do CDI`;
  if (titulo.modalidade === "IPCA_MAIS") return `IPCA + ${val}% a.a.`;
  return `${val}% a.a. prefixado`;
}

interface DepositTranche {
  dia: number;
  valor: number;
}

function buildTranches(
  valorInicial: number,
  aporteMensal: number,
  diasCorridos: number
): DepositTranche[] {
  const tranches: DepositTranche[] = [];
  if (valorInicial > 0) {
    tranches.push({ dia: 0, valor: valorInicial });
  }
  if (aporteMensal > 0) {
    let k = 1;
    while (true) {
      const diaAporte = Math.round((k * 365) / 12);
      if (diaAporte >= diasCorridos) break;
      tranches.push({ dia: diaAporte, valor: aporteMensal });
      k += 1;
      if (k > 600) break;
    }
  }
  return tranches;
}

function evaluateTitleAtDay(params: {
  tranches: DepositTranche[];
  currentDay: number;
  taxaAnualBrutaPercent: number;
  isentoIR: boolean;
  ipcaAnualPercent: number;
}): {
  totalAportado: number;
  totalAportadoCorrigidoIPCA: number;
  saldoBruto: number;
  rendimentoBruto: number;
  totalIOF: number;
  totalIR: number;
  totalImpostos: number;
  saldoLiquidoNominal: number;
  saldoLiquidoReal: number;
} {
  const rAnual = Math.max(0, params.taxaAnualBrutaPercent) / 100;
  const ipcaAnual = Math.max(0, params.ipcaAnualPercent) / 100;

  let totalAportado = 0;
  let totalAportadoCorrigidoIPCA = 0;
  let saldoBruto = 0;
  let totalIOF = 0;
  let totalIR = 0;
  let saldoLiquidoNominal = 0;

  for (let i = 0; i < params.tranches.length; i++) {
    const t = params.tranches[i];
    if (t.dia > params.currentDay) continue;

    const idadeDias = params.currentDay - t.dia;
    const gross =
      idadeDias === 0 ? t.valor : t.valor * Math.pow(1 + rAnual, idadeDias / 365);
    const taxes = calculateTitleTaxes(gross, t.valor, idadeDias, params.isentoIR);

    const fatorIpcaTranche =
      idadeDias === 0 ? 1 : Math.pow(1 + ipcaAnual, idadeDias / 365);

    totalAportado += t.valor;
    totalAportadoCorrigidoIPCA += t.valor * fatorIpcaTranche;
    saldoBruto += gross;
    totalIOF += taxes.iof;
    totalIR += taxes.ir;
    saldoLiquidoNominal += taxes.liquido;
  }

  const fatorIpcaTotal =
    params.currentDay === 0 ? 1 : Math.pow(1 + ipcaAnual, params.currentDay / 365);
  const saldoLiquidoReal =
    fatorIpcaTotal > 0 ? saldoLiquidoNominal / fatorIpcaTotal : saldoLiquidoNominal;

  return {
    totalAportado,
    totalAportadoCorrigidoIPCA,
    saldoBruto,
    rendimentoBruto: Math.max(0, saldoBruto - totalAportado),
    totalIOF,
    totalIR,
    totalImpostos: totalIOF + totalIR,
    saldoLiquidoNominal,
    saldoLiquidoReal,
  };
}

/**
 * Estima a taxa anual líquida efetiva (IRR simplificada ou exata por bissecção)
 * sobre os fluxos de aporte até `diasCorridos`.
 */
function solveEffectiveAnnualRatePercent(
  tranches: DepositTranche[],
  finalValue: number,
  diasCorridos: number
): number {
  const totalPrincipal = tranches.reduce((sum, t) => sum + t.valor, 0);
  if (totalPrincipal <= 0 || diasCorridos <= 0 || finalValue <= 0) return 0;

  // Caso simples: apenas 1 aporte no dia 0
  if (tranches.length === 1 && tranches[0].dia === 0) {
    return (Math.pow(finalValue / tranches[0].valor, 365 / diasCorridos) - 1) * 100;
  }

  // Bissecção para encontrar r tal que Σ aporte_i * (1+r)^((D - dia_i)/365) = finalValue
  const fv = (r: number) => {
    let sum = 0;
    for (let i = 0; i < tranches.length; i++) {
      const idadeAnos = (diasCorridos - tranches[i].dia) / 365;
      sum += tranches[i].valor * Math.pow(1 + r, idadeAnos);
    }
    return sum;
  };

  let low = -0.5;
  let high = 5.0;
  while (fv(high) < finalValue && high < 100) {
    high *= 2;
  }

  for (let iter = 0; iter < 60; iter++) {
    const mid = (low + high) / 2;
    if (fv(mid) < finalValue) {
      low = mid;
    } else {
      high = mid;
    }
  }

  return ((low + high) / 2) * 100;
}

/**
 * Busca por bissecção a taxa anual bruta (% a.a. e % do CDI) que um título
 * tributado (CDB) precisa render para empatar no centavo com `targetNetNominal`,
 * considerando todas as tranches de aporte e seus respectivos prazos de IR/IOF.
 */
export function solveEquivalentTaxedRateForTranches(params: {
  tranches: DepositTranche[];
  days: number;
  targetNetNominal: number;
  cdiAnnualPercent: number;
  ipcaAnnualPercent: number;
}): EquivalentRateResult {
  const totalPrincipal = params.tranches.reduce(
    (sum, t) => (t.dia <= params.days ? sum + t.valor : sum),
    0
  );
  if (
    params.tranches.length === 0 ||
    params.days <= 0 ||
    params.targetNetNominal <= totalPrincipal + 1e-9
  ) {
    return { annualRatePercent: 0, percentOfCdi: 0 };
  }

  const netForRate = (annualRatePercent: number) =>
    evaluateTitleAtDay({
      tranches: params.tranches,
      currentDay: params.days,
      taxaAnualBrutaPercent: annualRatePercent,
      isentoIR: false,
      ipcaAnualPercent: params.ipcaAnnualPercent,
    }).saldoLiquidoNominal;

  let low = 0;
  let high = 50;
  while (netForRate(high) < params.targetNetNominal && high < 100000) {
    high *= 2;
  }

  for (let iter = 0; iter < 70; iter++) {
    const mid = (low + high) / 2;
    if (netForRate(mid) < params.targetNetNominal) {
      low = mid;
    } else {
      high = mid;
    }
  }

  const annualRatePercent = (low + high) / 2;
  const percentOfCdi = annualRatePercentToCdiPercent(
    annualRatePercent,
    params.cdiAnnualPercent
  );
  return { annualRatePercent, percentOfCdi };
}

/**
 * Busca por bissecção a taxa anual bruta (% a.a. e % do CDI) que um título
 * isento (LCI/LCA) precisa render para empatar no centavo com `targetNetNominal`,
 * considerando todas as tranches de aporte.
 */
export function solveEquivalentExemptRateForTranches(params: {
  tranches: DepositTranche[];
  days: number;
  targetNetNominal: number;
  cdiAnnualPercent: number;
  ipcaAnnualPercent: number;
}): EquivalentRateResult {
  const totalPrincipal = params.tranches.reduce(
    (sum, t) => (t.dia <= params.days ? sum + t.valor : sum),
    0
  );
  if (
    params.tranches.length === 0 ||
    params.days <= 0 ||
    params.targetNetNominal <= totalPrincipal + 1e-9
  ) {
    return { annualRatePercent: 0, percentOfCdi: 0 };
  }

  const netForRate = (annualRatePercent: number) =>
    evaluateTitleAtDay({
      tranches: params.tranches,
      currentDay: params.days,
      taxaAnualBrutaPercent: annualRatePercent,
      isentoIR: true,
      ipcaAnualPercent: params.ipcaAnnualPercent,
    }).saldoLiquidoNominal;

  let low = 0;
  let high = 50;
  while (netForRate(high) < params.targetNetNominal && high < 100000) {
    high *= 2;
  }

  for (let iter = 0; iter < 70; iter++) {
    const mid = (low + high) / 2;
    if (netForRate(mid) < params.targetNetNominal) {
      low = mid;
    } else {
      high = mid;
    }
  }

  const annualRatePercent = (low + high) / 2;
  const percentOfCdi = annualRatePercentToCdiPercent(
    annualRatePercent,
    params.cdiAnnualPercent
  );
  return { annualRatePercent, percentOfCdi };
}

/**
 * Executa a simulação comparativa completa para até 3 títulos de Renda Fixa.
 */
export function simulateRendaFixa(
  input: RendaFixaInput
): RendaFixaSimulationResult {
  const valorInicial = Math.max(0, Number.isFinite(input.valorInicial) ? input.valorInicial : 0);
  const aporteMensal = Math.max(0, Number.isFinite(input.aporteMensal) ? input.aporteMensal : 0);
  const cdiAnual = Math.max(0, Number.isFinite(input.cdiAnual) ? input.cdiAnual : 0);
  const ipcaAnual = Math.max(0, Number.isFinite(input.ipcaAnual) ? input.ipcaAnual : 0);

  const prazoSanitized = Math.max(
    1,
    Math.min(
      input.unidadePrazo === "MESES" ? 480 : 14600,
      Math.round(Number.isFinite(input.prazo) ? input.prazo : 1)
    )
  );

  const diasCorridos =
    input.unidadePrazo === "MESES"
      ? monthsToCalendarDays(prazoSanitized)
      : prazoSanitized;
  const diasUteis = calendarDaysToBusinessDays(diasCorridos);
  const mesesEquivalentes = Number(((diasCorridos * 12) / 365).toFixed(1));
  const fatorIPCAPeriodo = Math.pow(1 + ipcaAnual / 100, diasCorridos / 365);
  const inflacaoAcumuladaPct = (fatorIPCAPeriodo - 1) * 100;

  // Garantir ao menos os 2 primeiros títulos ativos
  const activeTitulos = input.titulos.filter((t, idx) => idx < 2 || t.ativo);
  const tranches = buildTranches(valorInicial, aporteMensal, diasCorridos);

  const evaluated: TituloResult[] = activeTitulos.map((t) => {
    const taxaAnualBruta = resolveAnnualGrossRatePercent(t, cdiAnual, ipcaAnual);
    const taxaMensalBruta = annualToMonthlyRate(taxaAnualBruta);
    const taxaDiariaUtilBruta = annualToBusinessDailyRate(taxaAnualBruta);
    const taxaDiariaCorridaBruta = annualToCalendarDailyRate(taxaAnualBruta);

    const end = evaluateTitleAtDay({
      tranches,
      currentDay: diasCorridos,
      taxaAnualBrutaPercent: taxaAnualBruta,
      isentoIR: t.isentoIR,
      ipcaAnualPercent: ipcaAnual,
    });

    const rendimentoLiquidoNominal = Math.max(
      0,
      end.saldoLiquidoNominal - end.totalAportado
    );
    const aliquotaEfetivaImpostos =
      end.rendimentoBruto > 0 ? end.totalImpostos / end.rendimentoBruto : 0;

    const taxaAnualLiquidaEfetiva = solveEffectiveAnnualRatePercent(
      tranches,
      end.saldoLiquidoNominal,
      diasCorridos
    );
    const taxaRealLiquidaAnual = calculateRealRatePercent(
      taxaAnualLiquidaEfetiva,
      ipcaAnual
    );

    const ganhoRealAcimaIPCA =
      end.saldoLiquidoNominal - end.totalAportadoCorrigidoIPCA;
    const rentabilidadeRealPeriodoPct =
      end.totalAportadoCorrigidoIPCA > 0
        ? (ganhoRealAcimaIPCA / end.totalAportadoCorrigidoIPCA) * 100
        : 0;

    let cdbEquivalentePctCdi: number | null = null;
    let cdbEquivalenteAnualPct: number | null = null;
    let lciEquivalentePctCdi: number | null = null;
    let lciEquivalenteAnualPct: number | null = null;

    if (t.isentoIR) {
      const eq = solveEquivalentTaxedRateForTranches({
        tranches,
        days: diasCorridos,
        targetNetNominal: end.saldoLiquidoNominal,
        cdiAnnualPercent: cdiAnual,
        ipcaAnnualPercent: ipcaAnual,
      });
      cdbEquivalentePctCdi = eq.percentOfCdi;
      cdbEquivalenteAnualPct = eq.annualRatePercent;
    } else {
      const eq = solveEquivalentExemptRateForTranches({
        tranches,
        days: diasCorridos,
        targetNetNominal: end.saldoLiquidoNominal,
        cdiAnnualPercent: cdiAnual,
        ipcaAnnualPercent: ipcaAnual,
      });
      lciEquivalentePctCdi = eq.percentOfCdi;
      lciEquivalenteAnualPct = eq.annualRatePercent;
    }

    return {
      id: t.id,
      nome: t.nome.trim() || "Título",
      modalidade: t.modalidade,
      taxaConfigurada: t.taxa,
      isentoIR: t.isentoIR,
      cor: t.cor,
      taxaAnualBruta,
      taxaMensalBruta,
      taxaDiariaUtilBruta,
      taxaDiariaCorridaBruta,
      totalAportado: end.totalAportado,
      saldoBruto: end.saldoBruto,
      rendimentoBruto: end.rendimentoBruto,
      totalIOF: end.totalIOF,
      totalIR: end.totalIR,
      totalImpostos: end.totalImpostos,
      aliquotaIOFInicial: t.isentoIR ? 0 : getIOFRate(diasCorridos),
      aliquotaIRInicial: t.isentoIR ? 0 : getRegressiveIRRate(diasCorridos),
      aliquotaEfetivaImpostos,
      saldoLiquidoNominal: end.saldoLiquidoNominal,
      rendimentoLiquidoNominal,
      taxaAnualLiquidaEfetiva,
      saldoLiquidoReal: end.saldoLiquidoReal,
      totalAportadoCorrigidoIPCA: end.totalAportadoCorrigidoIPCA,
      ganhoRealAcimaIPCA,
      taxaRealLiquidaAnual,
      rentabilidadeRealPeriodoPct,
      cdbEquivalentePctCdi,
      cdbEquivalenteAnualPct,
      lciEquivalentePctCdi,
      lciEquivalenteAnualPct,
      isVencedor: false,
    };
  });

  // Ranking pelo maior saldo líquido real (desempate pelo líquido nominal)
  const ranked = [...evaluated].sort((a, b) => {
    const diffReal = b.saldoLiquidoReal - a.saldoLiquidoReal;
    if (Math.abs(diffReal) > 1e-6) return diffReal;
    return b.saldoLiquidoNominal - a.saldoLiquidoNominal;
  });

  const vencedorId = ranked[0].id;
  const titulos = evaluated.map((t) => ({
    ...t,
    isVencedor: t.id === vencedorId,
  }));
  const vencedor = titulos.find((t) => t.id === vencedorId)!;
  const segundoColocado =
    ranked.length > 1
      ? titulos.find((t) => t.id === ranked[1].id) ?? null
      : null;

  const diferencaRealParaSegundo = segundoColocado
    ? Math.max(0, vencedor.saldoLiquidoReal - segundoColocado.saldoLiquidoReal)
    : 0;
  const diferencaNominalParaSegundo = segundoColocado
    ? Math.max(
        0,
        vencedor.saldoLiquidoNominal - segundoColocado.saldoLiquidoNominal
      )
    : 0;
  const empateTecnico =
    segundoColocado !== null && diferencaRealParaSegundo < 1;

  // Destaque de equivalência: prioriza o melhor título isento
  const bestExempt = ranked.find((t) => t.isentoIR);
  let destaqueEquivalencia: EquivalenceHighlight;

  if (bestExempt && bestExempt.cdbEquivalentePctCdi !== null && bestExempt.cdbEquivalenteAnualPct !== null) {
    const configRef = activeTitulos.find((x) => x.id === bestExempt.id)!;
    destaqueEquivalencia = {
      tipo: "CDB_PARA_EMPATE_ISENTO",
      tituloReferenciaNome: bestExempt.nome,
      tituloReferenciaTaxaLabel: formatTituloRateLabel(configRef),
      equivalentePctCdi: bestExempt.cdbEquivalentePctCdi,
      equivalenteAnualPct: bestExempt.cdbEquivalenteAnualPct,
      diasCorridos,
    };
  } else {
    const bestTaxed = ranked[0];
    const configRef = activeTitulos.find((x) => x.id === bestTaxed.id)!;
    destaqueEquivalencia = {
      tipo: "ISENTO_PARA_EMPATE_TRIBUTADO",
      tituloReferenciaNome: bestTaxed.nome,
      tituloReferenciaTaxaLabel: formatTituloRateLabel(configRef),
      equivalentePctCdi: bestTaxed.lciEquivalentePctCdi ?? 0,
      equivalenteAnualPct: bestTaxed.lciEquivalenteAnualPct ?? 0,
      diasCorridos,
    };
  }

  // Série temporal para o gráfico
  const modoSerie: "DIARIO" | "MENSAL" =
    input.unidadePrazo === "DIAS" && diasCorridos <= 60 ? "DIARIO" : "MENSAL";

  const sampleDays: number[] = [];
  if (modoSerie === "DIARIO") {
    const step = diasCorridos <= 30 ? 1 : 2;
    for (let d = 0; d <= diasCorridos; d += step) {
      sampleDays.push(d);
    }
    if (sampleDays[sampleDays.length - 1] !== diasCorridos) {
      sampleDays.push(diasCorridos);
    }
  } else {
    sampleDays.push(0);
    const approxMonths = Math.max(1, Math.round((diasCorridos * 12) / 365));
    const stepMonths = approxMonths > 180 ? 12 : approxMonths > 60 ? 6 : approxMonths > 24 ? 2 : 1;
    for (let m = stepMonths; m < approxMonths; m += stepMonths) {
      const d = monthsToCalendarDays(m);
      if (d < diasCorridos && d !== sampleDays[sampleDays.length - 1]) {
        sampleDays.push(d);
      }
    }
    if (sampleDays[sampleDays.length - 1] !== diasCorridos) {
      sampleDays.push(diasCorridos);
    }
  }

  const seriesEvolucao: EvolutionPoint[] = sampleDays.map((dia) => {
    const mes = Number(((dia * 12) / 365).toFixed(1));
    let label = "Hoje";
    if (dia > 0) {
      if (modoSerie === "DIARIO") {
        label = `Dia ${dia}`;
      } else if (dia >= 365 && Math.abs(mes - Math.round(mes / 12) * 12) < 0.6) {
        const anos = Math.round(mes / 12);
        label = `Ano ${anos}`;
      } else {
        label = `Mês ${Math.round(mes)}`;
      }
    }

    const valores = {} as EvolutionPoint["valores"];
    for (const t of input.titulos) {
      const activeCfg = activeTitulos.find((a) => a.id === t.id);
      if (!activeCfg) {
        valores[t.id] = { liquidoNominal: 0, liquidoReal: 0 };
        continue;
      }
      const rAnual = resolveAnnualGrossRatePercent(activeCfg, cdiAnual, ipcaAnual);
      const snap = evaluateTitleAtDay({
        tranches,
        currentDay: dia,
        taxaAnualBrutaPercent: rAnual,
        isentoIR: activeCfg.isentoIR,
        ipcaAnualPercent: ipcaAnual,
      });
      valores[t.id] = {
        liquidoNominal: Math.round(snap.saldoLiquidoNominal * 100) / 100,
        liquidoReal: Math.round(snap.saldoLiquidoReal * 100) / 100,
      };
    }

    return { dia, mes, label, valores };
  });

  return {
    diasCorridos,
    diasUteis,
    mesesEquivalentes,
    temIOFNoPrazo: diasCorridos < 30,
    aliquotaIRReferencia: getRegressiveIRRate(diasCorridos),
    aliquotaIOFReferencia: getIOFRate(diasCorridos),
    fatorIPCAPeriodo,
    inflacaoAcumuladaPct,
    titulos,
    vencedor,
    segundoColocado,
    diferencaRealParaSegundo,
    diferencaNominalParaSegundo,
    empateTecnico,
    destaqueEquivalencia,
    modoSerie,
    seriesEvolucao,
  };
}
