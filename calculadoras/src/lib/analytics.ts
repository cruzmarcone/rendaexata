/**
 * Eventos anônimos de uso enviados ao Google Analytics 4 (G-C3QP3M9JXK).
 *
 * REGRA DE PRIVACIDADE: nenhum valor financeiro digitado pelo visitante pode
 * sair do navegador. A tipagem abaixo restringe cada evento apenas às suas
 * chaves permitidas e valores literais/categóricos seguros — nunca números
 * nem strings livres que possam carregar quantias em reais.
 */

export type AnalyticsToolName = "amortizacao" | "renda_fixa" | "preco_teto";

export type AnalyticsFieldName =
  | "saldoDevedorAtual"
  | "prazoRestante"
  | "taxaJurosAnual"
  | "sistemaAmortizacao"
  | "aporteExtraMensal"
  | "aporteExtraUnico"
  | "estrategiaAmortizacao"
  | "rentabilidadeAnual"
  | "comImpostoRenda"
  | "valorInicial"
  | "aporteMensal"
  | "prazo"
  | "unidadePrazo"
  | "cdiAnual"
  | "ipcaAnual"
  | "titulo_1_nome"
  | "titulo_1_modalidade"
  | "titulo_1_taxa"
  | "titulo_1_isentoIR"
  | "titulo_1_ativo"
  | "titulo_2_nome"
  | "titulo_2_modalidade"
  | "titulo_2_taxa"
  | "titulo_2_isentoIR"
  | "titulo_2_ativo"
  | "titulo_3_nome"
  | "titulo_3_modalidade"
  | "titulo_3_taxa"
  | "titulo_3_isentoIR"
  | "titulo_3_ativo"
  | "tipoAtivo"
  | "cotacaoAtual"
  | "modoDividendo"
  | "dividendoAnual"
  | "dyEsperado"
  | "lpa"
  | "vpa"
  | "dyMinimoBazin"
  | "cotasIniciais"
  | "prazoMeses"
  | "reset_defaults";

export type AnalyticsOptionValue =
  | "sac"
  | "price"
  | "reduzir_prazo"
  | "reduzir_parcela"
  | "com_ir"
  | "isento"
  | "tributado"
  | "meses"
  | "dias"
  | "pos_cdi"
  | "ipca_mais"
  | "prefixado"
  | "acao"
  | "fii"
  | "valor"
  | "dy"
  | "on"
  | "off"
  | "reset";

export interface AnalyticsEventMap {
  simulation_start: {
    tool_name?: AnalyticsToolName;
    first_field: AnalyticsFieldName;
  };
  simulation_field_change: {
    tool_name?: AnalyticsToolName;
    field_name: AnalyticsFieldName;
    option_value?: AnalyticsOptionValue;
  };
  simulation_result_view:
    | {
        tool_name?: "amortizacao";
        verdict: "amortizar" | "investir" | "empate";
        sistema: "sac" | "price";
        estrategia: "reduzir_prazo" | "reduzir_parcela";
        com_ir: boolean;
      }
    | {
        tool_name: "renda_fixa";
        winner_exempt: boolean;
        winner_modality: "pos_cdi" | "ipca_mais" | "prefixado";
        unidade_prazo: "meses" | "dias";
      }
    | {
        tool_name: "preco_teto";
        tipo_ativo: "acao" | "fii";
        status_bazin: "com_margem" | "acima_do_teto" | "indisponivel";
        modo_dividendo: "valor" | "dy";
      };
  simulation_summary_copy: {
    tool_name?: AnalyticsToolName;
    success: boolean;
  };
  simulation_summary_download: {
    tool_name?: AnalyticsToolName;
    format: "csv";
  };
  assumptions_open: {
    tool_name?: AnalyticsToolName;
  };
  guide_cta_click: {
    tool_name?: AnalyticsToolName;
    guide_topic:
      | "cdb"
      | "sac-price"
      | "prazo-parcela"
      | "cet"
      | "cdb-lci"
      | "ipca-real"
      | "iof-30"
      | "tesouro-ipca"
      | "bazin-pratica"
      | "graham-pratica"
      | "magic-number"
      | "dividend-trap";
  };
}

export type AnalyticsEventName = keyof AnalyticsEventMap;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackEvent<K extends AnalyticsEventName>(
  name: K,
  params?: AnalyticsEventMap[K]
): void {
  if (typeof window === "undefined" || typeof window.gtag !== "function") {
    return;
  }
  try {
    window.gtag("event", name, params ?? {});
  } catch {
    // Falhas de rastreamento nunca devem afetar as calculadoras.
  }
}
