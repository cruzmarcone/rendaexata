import { describe, expect, it } from "vitest";
import {
  annualToMonthlyRate,
  calculatePricePayment,
  DEFAULT_SIMULATION_INPUT,
  getRegressiveIRRate,
  simulateComparison,
} from "../finance";

describe("annualToMonthlyRate", () => {
  it("converte taxa anual composta para mensal equivalente", () => {
    const monthly = annualToMonthlyRate(12);
    // (1 + monthly)^12 - 1 deve ser ~0.12
    const reconverted = Math.pow(1 + monthly, 12) - 1;
    expect(reconverted).toBeCloseTo(0.12, 10);
  });

  it("retorna 0 para taxas menores ou iguais a zero", () => {
    expect(annualToMonthlyRate(0)).toBe(0);
    expect(annualToMonthlyRate(-5)).toBe(0);
  });
});

describe("getRegressiveIRRate", () => {
  it("aplica as faixas corretas da tabela regressiva", () => {
    expect(getRegressiveIRRate(30)).toBe(0.225);
    expect(getRegressiveIRRate(180)).toBe(0.225);
    expect(getRegressiveIRRate(181)).toBe(0.2);
    expect(getRegressiveIRRate(360)).toBe(0.2);
    expect(getRegressiveIRRate(361)).toBe(0.175);
    expect(getRegressiveIRRate(720)).toBe(0.175);
    expect(getRegressiveIRRate(721)).toBe(0.15);
  });
});

describe("calculatePricePayment", () => {
  it("calcula parcela fixa corretamente na Tabela Price", () => {
    const rate = annualToMonthlyRate(12);
    const pmt = calculatePricePayment(100000, rate, 120);
    expect(pmt).toBeGreaterThan(1300);
    expect(pmt).toBeLessThan(1500);
  });

  it("divide igualmente quando a taxa é zero", () => {
    expect(calculatePricePayment(12000, 0, 12)).toBe(1000);
  });
});

describe("simulateComparison", () => {
  it("zera o saldo devedor ao final do prazo no cenário base SAC e Price", () => {
    const sac = simulateComparison({
      ...DEFAULT_SIMULATION_INPUT,
      sistemaAmortizacao: "SAC",
    });
    const price = simulateComparison({
      ...DEFAULT_SIMULATION_INPUT,
      sistemaAmortizacao: "PRICE",
    });

    const lastSac = sac.seriesMensal[sac.seriesMensal.length - 1];
    const lastPrice = price.seriesMensal[price.seriesMensal.length - 1];

    expect(lastSac.saldoDevedorBase).toBe(0);
    expect(lastPrice.saldoDevedorBase).toBe(0);
    expect(sac.economiaJuros).toBeGreaterThan(0);
    expect(price.economiaJuros).toBeGreaterThan(0);
  });

  it("reduz o prazo quando estratégia é REDUZIR_PRAZO com aporte extra", () => {
    const res = simulateComparison({
      ...DEFAULT_SIMULATION_INPUT,
      aporteExtraMensal: 1000,
      estrategiaAmortizacao: "REDUZIR_PRAZO",
    });

    expect(res.mesesAmortizado).toBeLessThan(res.mesesBase);
    expect(res.mesesEconomizados).toBe(res.mesesBase - res.mesesAmortizado);
  });

  it("reduz a parcela e mantém prazo próximo ao original em REDUZIR_PARCELA", () => {
    const res = simulateComparison({
      ...DEFAULT_SIMULATION_INPUT,
      aporteExtraUnico: 50000,
      aporteExtraMensal: 0,
      estrategiaAmortizacao: "REDUZIR_PARCELA",
    });

    expect(res.parcelaInicialAmortizada).toBeLessThan(res.parcelaInicialBase);
    expect(res.economiaJuros).toBeGreaterThan(0);
  });

  it("calcula isenção de IR quando comImpostoRenda é false (LCI/LCA)", () => {
    const comIr = simulateComparison({
      ...DEFAULT_SIMULATION_INPUT,
      comImpostoRenda: true,
    });
    const semIr = simulateComparison({
      ...DEFAULT_SIMULATION_INPUT,
      comImpostoRenda: false,
    });

    expect(comIr.totalImpostoRendaPago).toBeGreaterThan(0);
    expect(semIr.totalImpostoRendaPago).toBe(0);
    expect(semIr.saldoLiquidoInvestidoFinal).toBeGreaterThan(
      comIr.saldoLiquidoInvestidoFinal
    );
  });

  it("identifica corretamente o mês de superação do saldo devedor base", () => {
    const res = simulateComparison(DEFAULT_SIMULATION_INPUT);
    expect(res.mesSuperacao).not.toBeNull();
    if (res.mesSuperacao !== null) {
      const row = res.seriesMensal[res.mesSuperacao];
      expect(row.saldoLiquidoInvestido).toBeGreaterThanOrEqual(
        row.saldoDevedorBase
      );
      if (res.mesSuperacao > 0) {
        const prev = res.seriesMensal[res.mesSuperacao - 1];
        expect(prev.saldoLiquidoInvestido).toBeLessThan(prev.saldoDevedorBase);
      }
    }
  });

  it("retorna EMPATE quando não há nenhum aporte extra", () => {
    const res = simulateComparison({
      ...DEFAULT_SIMULATION_INPUT,
      aporteExtraMensal: 0,
      aporteExtraUnico: 0,
    });
    expect(res.vencedor).toBe("EMPATE");
    expect(res.diferencaReais).toBe(0);
    expect(res.economiaJuros).toBe(0);
    expect(res.mesesEconomizados).toBe(0);
    expect(res.patrimonioLiquidoAmortizarFinal).toBe(0);
  });

  it("declara AMORTIZAR vencedor quando taxa do financiamento supera rentabilidade líquida", () => {
    const res = simulateComparison({
      ...DEFAULT_SIMULATION_INPUT,
      taxaJurosAnual: 14,
      rentabilidadeAnual: 10,
      comImpostoRenda: true,
      estrategiaAmortizacao: "REDUZIR_PRAZO",
    });

    expect(res.vencedor).toBe("AMORTIZAR");
    expect(res.patrimonioLiquidoAmortizarFinal).toBeGreaterThan(
      res.saldoLiquidoInvestidoFinal
    );
    expect(res.diferencaReais).toBeCloseTo(
      res.patrimonioLiquidoAmortizarFinal - res.saldoLiquidoInvestidoFinal,
      6
    );
  });

  it("declara INVESTIR vencedor quando rentabilidade líquida supera taxa do financiamento", () => {
    const res = simulateComparison({
      ...DEFAULT_SIMULATION_INPUT,
      taxaJurosAnual: 8,
      rentabilidadeAnual: 14,
      comImpostoRenda: false,
      estrategiaAmortizacao: "REDUZIR_PRAZO",
    });

    expect(res.vencedor).toBe("INVESTIR");
    expect(res.saldoLiquidoInvestidoFinal).toBeGreaterThan(
      res.patrimonioLiquidoAmortizarFinal
    );
    expect(res.diferencaReais).toBeCloseTo(
      res.saldoLiquidoInvestidoFinal - res.patrimonioLiquidoAmortizarFinal,
      6
    );
  });

  it("reinveste a economia mensal da parcela em REDUZIR_PARCELA até o prazo final", () => {
    const res = simulateComparison({
      ...DEFAULT_SIMULATION_INPUT,
      taxaJurosAnual: 13,
      rentabilidadeAnual: 10,
      aporteExtraUnico: 50000,
      aporteExtraMensal: 0,
      estrategiaAmortizacao: "REDUZIR_PARCELA",
    });

    expect(res.vencedor).toBe("AMORTIZAR");
    expect(res.patrimonioLiquidoAmortizarFinal).toBeGreaterThan(0);
    expect(res.patrimonioLiquidoAmortizarFinal).toBeGreaterThan(
      res.saldoLiquidoInvestidoFinal
    );
  });

  it("aloca o excedente de aporteExtraUnico > saldoDevedorAtual no mês 0 do Cenário Amortizar", () => {
    const res = simulateComparison({
      ...DEFAULT_SIMULATION_INPUT,
      saldoDevedorAtual: 100000,
      aporteExtraUnico: 150000,
      aporteExtraMensal: 0,
      prazoRestante: 60,
      taxaJurosAnual: 12,
      rentabilidadeAnual: 10,
      comImpostoRenda: false,
    });

    expect(res.seriesMensal[0].saldoDevedorAmortizado).toBe(0);
    expect(res.seriesMensal[0].saldoLiquidoReinvestidoAmortizar).toBe(50000);
    expect(res.patrimonioLiquidoAmortizarFinal).toBeGreaterThan(50000);
    expect(res.vencedor).toBe("AMORTIZAR");
  });

  it("respeita o limite máximo de 600 meses para prazoRestante", () => {
    const res = simulateComparison({
      ...DEFAULT_SIMULATION_INPUT,
      prazoRestante: 1200,
    });

    expect(res.mesesBase).toBe(600);
    expect(res.seriesMensal.length).toBe(601);
  });
});
