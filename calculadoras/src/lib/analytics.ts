/**
 * Eventos anônimos de uso enviados ao Google Analytics 4 (G-C3QP3M9JXK).
 *
 * REGRA DE PRIVACIDADE: nenhum valor financeiro digitado pelo visitante pode
 * sair do navegador. Por isso os parâmetros aceitam apenas strings categóricas
 * (nome do campo, opção escolhida, vencedor) e booleanos — nunca números.
 */

export type AnalyticsEventName =
  | "simulation_start"
  | "simulation_field_change"
  | "simulation_result_view"
  | "simulation_summary_copy"
  | "simulation_summary_download"
  | "assumptions_open"
  | "guide_cta_click";

export type AnalyticsToolName = "amortizacao" | "renda_fixa" | "preco_teto";

export type AnalyticsParams = Record<string, string | boolean>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackEvent(
  name: AnalyticsEventName,
  params: AnalyticsParams = {}
): void {
  if (typeof window === "undefined" || typeof window.gtag !== "function") {
    return;
  }
  try {
    window.gtag("event", name, params);
  } catch {
    // Falhas de rastreamento nunca devem afetar o simulador.
  }
}
