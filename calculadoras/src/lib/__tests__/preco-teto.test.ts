import { describe, expect, it } from "vitest";
import {
  calculateBazinPrice,
  calculateGrahamPrice,
  calculateMagicNumber,
  calculateMarginOfSafety,
  calculateUpsidePercent,
  DEFAULT_FII_PRESET,
  DEFAULT_PRECO_TETO_INPUT,
  simulatePrecoTeto,
} from "../preco-teto";
import { buildPrecoTetoCsv, buildPrecoTetoSummary } from "../preco-teto-summary";

describe("fórmulas de valuation (Bazin, Graham, Margem e Magic Number)", () => {
  it("calcula corretamente o Preço Teto Bazin", () => {
    expect(calculateBazinPrice(2.4, 6)).toBeCloseTo(40, 8);
    expect(calculateBazinPrice(10.8, 9)).toBeCloseTo(120, 8);
    expect(calculateBazinPrice(0, 6)).toBeNull();
    expect(calculateBazinPrice(2.4, 0)).toBeNull();
  });

  it("calcula corretamente o Preço Justo de Graham", () => {
    // √(22.5 * 4 * 25) = √2250 ≈ 47.4341649
    expect(calculateGrahamPrice(4, 25)).toBeCloseTo(Math.sqrt(2250), 8);
    expect(calculateGrahamPrice(0, 25)).toBeNull();
    expect(calculateGrahamPrice(-2, 25)).toBeNull();
    expect(calculateGrahamPrice(4, -5)).toBeNull();
  });

  it("calcula corretamente a Margem de Segurança e o upside", () => {
    // Teto 40, cotação 30 -> margem (40 - 30) / 40 = 25%, upside +33,33%
    expect(calculateMarginOfSafety(30, 40)).toBeCloseTo(25, 8);
    expect(calculateUpsidePercent(30, 40)).toBeCloseTo(33.333333, 5);
    // Cotação acima do teto -> margem negativa
    expect(calculateMarginOfSafety(50, 40)).toBeCloseTo(-25, 8);
    expect(calculateMarginOfSafety(40, 40)).toBe(0);
    expect(calculateMarginOfSafety(30, null)).toBeNull();
  });

  it("calcula o Magic Number sempre arredondando para cima", () => {
    expect(calculateMagicNumber(100, 1)).toBe(100);
    // 100 / 0.90 = 111.11 -> 112 cotas
    expect(calculateMagicNumber(100, 0.9)).toBe(112);
    expect(calculateMagicNumber(100, 0)).toBeNull();
    expect(calculateMagicNumber(0, 0.9)).toBeNull();
  });
});

describe("simulatePrecoTeto", () => {
  it("calcula Bazin, Graham, Magic Number e ponto de virada para Ação", () => {
    const res = simulatePrecoTeto(DEFAULT_PRECO_TETO_INPUT);
    expect(res.precoTetoBazin).toBeCloseTo(2.6 / 0.06, 6);
    expect(res.precoJustoGraham).toBeCloseTo(Math.sqrt(22.5 * 4.5 * 22), 6);
    expect(res.statusBazin).toBe("COM_MARGEM");
    expect(res.magicNumber).toBe(Math.ceil(32.5 / (2.6 / 12)));
    expect(res.mesPontoVirada).not.toBeNull();
    expect(res.cotasFinais).toBeGreaterThan(DEFAULT_PRECO_TETO_INPUT.cotasIniciais);
  });

  it("desativa Graham quando tipoAtivo é FII", () => {
    const res = simulatePrecoTeto(DEFAULT_FII_PRESET);
    expect(res.precoJustoGraham).toBeNull();
    expect(res.margemSegurancaGraham).toBeNull();
    expect(res.statusGraham).toBe("INDISPONIVEL");
    expect(res.magicNumber).toBe(112);
  });

  it("reconhece ponto de virada 0 quando posição inicial já atinge o Magic Number", () => {
    const res = simulatePrecoTeto({
      ...DEFAULT_FII_PRESET,
      cotasIniciais: 112,
      aporteMensal: 0,
    });
    expect(res.mesPontoVirada).toBe(0);
    expect(res.pontoViradaDentroDoPrazo).toBe(true);
    expect(res.cotasFaltantesMagicNumber).toBe(0);
  });

  it("acumula caixa residual entre meses até comprar nova cota inteira", () => {
    // 100 cotas * 0.90 = R$ 90/mês dividendos, cotação R$ 100, sem aporte:
    // Mês 1: 90 < 100 -> 0 novas cotas, caixa 90
    // Mês 2: 90 + 90 = 180 -> 1 nova cota, caixa 80
    const res = simulatePrecoTeto({
      ...DEFAULT_FII_PRESET,
      cotasIniciais: 100,
      aporteMensal: 0,
      prazoMeses: 12,
    });
    expect(res.seriesMensal[1].novasCotasTotal).toBe(0);
    expect(res.seriesMensal[1].caixaResidual).toBeCloseTo(90, 6);
    expect(res.seriesMensal[2].novasCotasTotal).toBe(1);
    expect(res.seriesMensal[2].cotasFimMes).toBe(101);
    expect(res.seriesMensal[2].caixaResidual).toBeCloseTo(80, 6);
  });

  it("permite informar dividendos em modo DY %", () => {
    const res = simulatePrecoTeto({
      ...DEFAULT_PRECO_TETO_INPUT,
      cotacaoAtual: 50,
      modoDividendo: "DY",
      dyEsperado: 10,
      dyMinimoBazin: 6,
    });
    expect(res.dividendoAnualPorCota).toBeCloseTo(5, 8);
    expect(res.precoTetoBazin).toBeCloseTo(5 / 0.06, 6);
  });

  it("retorna null quando dividendo é zero", () => {
    const res = simulatePrecoTeto({
      ...DEFAULT_FII_PRESET,
      dividendoAnual: 0,
      aporteMensal: 0,
    });
    expect(res.magicNumber).toBeNull();
    expect(res.mesPontoVirada).toBeNull();
    expect(res.precoTetoBazin).toBeNull();
  });

  it("encontra o ponto de virada mesmo com aporteMensal = 0 e prazo curto quando há cotas iniciais", () => {
    // 20 cotas * R$ 0,90/mês = R$ 18/mês; no mês 12 ainda não há nova cota em todo mês,
    // mas apenas reinvestindo dividendos a carteira continua crescendo até o Magic Number (112 cotas).
    const res = simulatePrecoTeto({
      ...DEFAULT_FII_PRESET,
      cotasIniciais: 20,
      aporteMensal: 0,
      prazoMeses: 12,
    });
    expect(res.mesPontoVirada).not.toBeNull();
    expect(res.mesPontoVirada!).toBeGreaterThan(12);
    expect(res.pontoViradaDentroDoPrazo).toBe(false);
  });

  it("mantém Mês 0 com dividendosMes = 0 para que a soma do CSV bata com dividendosAcumuladosFinal", () => {
    const res = simulatePrecoTeto(DEFAULT_PRECO_TETO_INPUT);
    expect(res.seriesMensal[0].dividendosMes).toBe(0);
    expect(res.seriesMensal[0].novasCotasPorDividendos).toBe(0);

    const somaMensal = res.seriesMensal.reduce(
      (sum, row) => sum + row.dividendosMes,
      0
    );
    expect(somaMensal).toBeCloseTo(res.dividendosAcumuladosFinal, 6);
  });

  it("gera resumo textual e CSV válidos", () => {
    const res = simulatePrecoTeto(DEFAULT_PRECO_TETO_INPUT);
    const summary = buildPrecoTetoSummary(
      DEFAULT_PRECO_TETO_INPUT,
      res,
      new Date("2026-12-28T12:00:00Z")
    );
    const csv = buildPrecoTetoCsv(res);

    expect(summary).toContain("Preço Teto Bazin");
    expect(summary).toContain("Magic Number");
    expect(csv.split("\r\n")).toHaveLength(
      DEFAULT_PRECO_TETO_INPUT.prazoMeses + 2
    ); // header + mês 0..120
  });
});
