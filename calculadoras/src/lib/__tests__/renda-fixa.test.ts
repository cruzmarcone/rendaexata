import { describe, expect, it } from "vitest";
import {
  annualToBusinessDailyRate,
  annualToCalendarDailyRate,
  annualToMonthlyRate,
  calculateEquivalentCdbForExempt,
  calculateEquivalentExemptForTaxed,
  calculateRealRatePercent,
  calculateTitleTaxes,
  DEFAULT_RENDA_FIXA_INPUT,
  getIOFRate,
  getRegressiveIRRate,
  resolveAnnualGrossRatePercent,
  simulateRendaFixa,
} from "../renda-fixa";
import { buildRendaFixaCsv, buildRendaFixaSummary } from "../renda-fixa-summary";

describe("conversões de taxa (Renda Fixa)", () => {
  it("recompõe exatamente a taxa anual a partir da mensal, diária útil e diária corrida", () => {
    const annual = 13.25;
    const rM = annualToMonthlyRate(annual);
    const rDu = annualToBusinessDailyRate(annual);
    const rDc = annualToCalendarDailyRate(annual);

    expect(Math.pow(1 + rM, 12) - 1).toBeCloseTo(annual / 100, 10);
    expect(Math.pow(1 + rDu, 252) - 1).toBeCloseTo(annual / 100, 10);
    expect(Math.pow(1 + rDc, 365) - 1).toBeCloseTo(annual / 100, 10);
  });

  it("retorna 0 para taxas <= 0", () => {
    expect(annualToBusinessDailyRate(0)).toBe(0);
    expect(annualToBusinessDailyRate(-10)).toBe(0);
    expect(annualToCalendarDailyRate(0)).toBe(0);
  });
});

describe("tabela regressiva de IR e IOF", () => {
  it("aplica os limites exatos do IR regressivo", () => {
    expect(getRegressiveIRRate(180)).toBe(0.225);
    expect(getRegressiveIRRate(181)).toBe(0.2);
    expect(getRegressiveIRRate(360)).toBe(0.2);
    expect(getRegressiveIRRate(361)).toBe(0.175);
    expect(getRegressiveIRRate(720)).toBe(0.175);
    expect(getRegressiveIRRate(721)).toBe(0.15);
  });

  it("aplica os limites exatos do IOF (Decreto 6.306/2007)", () => {
    expect(getIOFRate(0)).toBe(0);
    expect(getIOFRate(1)).toBe(0.96);
    expect(getIOFRate(15)).toBe(0.5);
    expect(getIOFRate(29)).toBe(0.03);
    expect(getIOFRate(30)).toBe(0);
    expect(getIOFRate(100)).toBe(0);
  });

  it("cobra IOF antes do IR sobre o rendimento remanescente", () => {
    // Principal 10.000, bruto 11.000 (lucro 1.000) em 15 dias:
    // IOF = 50% de 1.000 = 500; base IR = 500; IR = 22,5% de 500 = 112,50
    const res = calculateTitleTaxes(11000, 10000, 15, false);
    expect(res.rendimentoBruto).toBe(1000);
    expect(res.iof).toBeCloseTo(500, 6);
    expect(res.ir).toBeCloseTo(112.5, 6);
    expect(res.totalImpostos).toBeCloseTo(612.5, 6);
    expect(res.liquido).toBeCloseTo(10387.5, 6);
  });

  it("mantém IOF e IR zerados para títulos isentos mesmo abaixo de 30 dias", () => {
    const res = calculateTitleTaxes(11000, 10000, 10, true);
    expect(res.iof).toBe(0);
    expect(res.ir).toBe(0);
    expect(res.totalImpostos).toBe(0);
    expect(res.liquido).toBe(11000);
  });
});

describe("resolveAnnualGrossRatePercent e Fisher", () => {
  it("calcula taxa anual bruta para POS_CDI, IPCA_MAIS e PREFIXADO", () => {
    expect(
      resolveAnnualGrossRatePercent({ modalidade: "POS_CDI", taxa: 110 }, 10, 4.5)
    ).toBeCloseTo(11, 8);
    expect(
      resolveAnnualGrossRatePercent({ modalidade: "IPCA_MAIS", taxa: 6 }, 10, 5)
    ).toBeCloseTo(11.3, 8);
    expect(
      resolveAnnualGrossRatePercent({ modalidade: "PREFIXADO", taxa: 12.5 }, 10, 4.5)
    ).toBeCloseTo(12.5, 8);
  });

  it("retorna taxa real 0% quando nominal líquida iguala o IPCA", () => {
    expect(calculateRealRatePercent(4.5, 4.5)).toBeCloseTo(0, 10);
    expect(calculateRealRatePercent(10, 5)).toBeCloseTo((1.1 / 1.05 - 1) * 100, 8);
  });
});

describe("equivalência exata CDB ↔ LCI/LCA", () => {
  it("encontra o CDB que empata no centavo com LCI/LCA em 15 dias (com IOF) e 730 dias (sem IOF)", () => {
    for (const days of [15, 180, 360, 730]) {
      const cdi = 13.25;
      const lciAnnual = cdi * 0.9;
      const eq = calculateEquivalentCdbForExempt({
        exemptAnnualRatePercent: lciAnnual,
        cdiAnnualPercent: cdi,
        days,
      });

      const principal = 10000;
      const lciGross = principal * Math.pow(1 + lciAnnual / 100, days / 365);
      const cdbGross =
        principal * Math.pow(1 + eq.annualRatePercent / 100, days / 365);
      const cdbNet = calculateTitleTaxes(cdbGross, principal, days, false).liquido;

      expect(cdbNet).toBeCloseTo(lciGross, 4);

      // Inverso deve retornar exatamente 90% do CDI
      const inv = calculateEquivalentExemptForTaxed({
        taxedAnnualRatePercent: eq.annualRatePercent,
        cdiAnnualPercent: cdi,
        days,
      });
      expect(inv.percentOfCdi).toBeCloseTo(90, 4);
    }
  });
});

describe("simulateRendaFixa", () => {
  it("compara os 3 títulos padrão e elege corretamente o maior saldo líquido real", () => {
    const res = simulateRendaFixa(DEFAULT_RENDA_FIXA_INPUT);
    expect(res.titulos).toHaveLength(3);
    expect(res.diasCorridos).toBe(730);
    expect(res.temIOFNoPrazo).toBe(false);

    const maxReal = Math.max(...res.titulos.map((t) => t.saldoLiquidoReal));
    expect(res.vencedor.saldoLiquidoReal).toBe(maxReal);
    expect(res.vencedor.isVencedor).toBe(true);
    expect(res.seriesEvolucao.length).toBeGreaterThan(2);
  });

  it("gera série diária com IOF visível quando prazo é em dias < 30", () => {
    const res = simulateRendaFixa({
      ...DEFAULT_RENDA_FIXA_INPUT,
      aporteMensal: 0,
      prazo: 20,
      unidadePrazo: "DIAS",
    });

    expect(res.modoSerie).toBe("DIARIO");
    expect(res.temIOFNoPrazo).toBe(true);
    expect(res.titulos[0].totalIOF).toBeGreaterThan(0);
    expect(res.titulos[1].totalIOF).toBe(0); // LCI/LCA isenta
    expect(res.vencedor.id).toBe("titulo_2");
  });

  it("permite ocultar o 3º título e mantém os 2 primeiros ativos", () => {
    const res = simulateRendaFixa({
      ...DEFAULT_RENDA_FIXA_INPUT,
      titulos: [
        DEFAULT_RENDA_FIXA_INPUT.titulos[0],
        DEFAULT_RENDA_FIXA_INPUT.titulos[1],
        { ...DEFAULT_RENDA_FIXA_INPUT.titulos[2], ativo: false },
      ],
    });
    expect(res.titulos).toHaveLength(2);
  });

  it("gera resumo textual e CSV válidos", () => {
    const res = simulateRendaFixa(DEFAULT_RENDA_FIXA_INPUT);
    const summary = buildRendaFixaSummary(
      DEFAULT_RENDA_FIXA_INPUT,
      res,
      new Date("2026-12-28T12:00:00Z")
    );
    const csv = buildRendaFixaCsv(res);

    expect(summary).toContain("Comparador Real de Renda Fixa");
    expect(summary).toContain("VENCEDOR");
    expect(csv.split("\r\n")).toHaveLength(4); // header + 3 títulos
  });
});
