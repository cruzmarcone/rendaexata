import { describe, expect, it } from "vitest";
import {
  DEFAULT_SIMULATION_INPUT,
  getRegressiveIRRate,
  monthsToCalendarDays,
  simulateComparison,
} from "../finance";
import { buildMonthlyCsv, buildSimulationSummary, SIMULATOR_URL } from "../summary";

describe("monthsToCalendarDays", () => {
  it("usa dias corridos reais nas fronteiras da tabela regressiva", () => {
    expect(getRegressiveIRRate(monthsToCalendarDays(6))).toBe(0.2);
    expect(getRegressiveIRRate(monthsToCalendarDays(12))).toBe(0.175);
    expect(getRegressiveIRRate(monthsToCalendarDays(24))).toBe(0.15);
    expect(getRegressiveIRRate(monthsToCalendarDays(5))).toBe(0.225);
  });
});

describe("buildSimulationSummary", () => {
  const result = simulateComparison(DEFAULT_SIMULATION_INPUT);
  const text = buildSimulationSummary(
    DEFAULT_SIMULATION_INPUT,
    result,
    new Date(2026, 11, 28)
  );

  it("inclui dados, veredito, premissas e aviso educativo", () => {
    expect(text).toContain("28/12/2026");
    expect(text).toContain("SAC");
    expect(text).toContain("Reduzir prazo");
    expect(text).toMatch(/vence por|Empate técnico/);
    expect(text).toContain("MIP e DFI");
    expect(text).toContain("não é recomendação financeira");
    expect(text).toContain(SIMULATOR_URL);
  });
});

describe("buildMonthlyCsv", () => {
  it("gera uma linha por mês com separador ; e vírgula decimal", () => {
    const result = simulateComparison({ ...DEFAULT_SIMULATION_INPUT, prazoRestante: 12 });
    const lines = buildMonthlyCsv(result.seriesMensal).split("\r\n");
    expect(lines).toHaveLength(result.seriesMensal.length + 1);
    expect(lines[0].split(";")).toHaveLength(12);
    expect(lines[1].split(";")).toHaveLength(12);
    expect(lines[1]).toMatch(/^0;0,00;0,00;250000,00;/);
    expect(lines[2]).toMatch(/^1;\d+,\d{2};/);
  });
});
