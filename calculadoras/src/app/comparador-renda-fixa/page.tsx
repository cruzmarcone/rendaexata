import type { Metadata } from "next";
import React from "react";
import { ToolHeader } from "@/components/shared/ToolHeader";
import { ToolFooter } from "@/components/shared/ToolFooter";
import { RendaFixaClient } from "@/components/renda-fixa/RendaFixaClient";
import { RendaFixaMethodology } from "@/components/renda-fixa/RendaFixaMethodology";
import { RendaFixaGuide } from "@/components/renda-fixa/RendaFixaGuide";
import { RendaFixaFaq } from "@/components/renda-fixa/RendaFixaFaq";

export const metadata: Metadata = {
  title: "Comparador de Renda Fixa Pós-IR e IPCA | Renda Exata",
  description:
    "Compare CDB, LCI/LCA e Tesouro IPCA+ lado a lado com IR regressivo, IOF, inflação (IPCA) e taxa equivalente líquida. Gratuito, rápido e sem cadastro.",
  keywords: [
    "comparador renda fixa",
    "CDB vs LCI LCA",
    "calculadora taxa equivalente CDB",
    "rentabilidade real IPCA",
    "simulador tesouro IPCA",
  ],
  alternates: {
    canonical: "https://rendaexata.com.br/comparador-renda-fixa/",
  },
  openGraph: {
    title: "Comparador de Renda Fixa Pós-IR e IPCA | Renda Exata",
    description:
      "Compare CDB, LCI/LCA e Tesouro IPCA+ lado a lado com IR regressivo, IOF, inflação (IPCA) e taxa equivalente líquida.",
    url: "https://rendaexata.com.br/comparador-renda-fixa/",
    siteName: "Renda Exata",
    locale: "pt_BR",
    type: "website",
    images: [
      {
        url: "https://rendaexata.com.br/og-image.png",
        width: 1200,
        height: 630,
        alt: "Renda Exata — Comparador Real de Renda Fixa Pós-IR e Inflação",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Comparador de Renda Fixa Pós-IR e IPCA | Renda Exata",
    description:
      "Compare CDB, LCI/LCA e Tesouro IPCA+ com cálculo de IR regressivo, IOF, IPCA e taxa equivalente líquida.",
    images: ["https://rendaexata.com.br/og-image.png"],
  },
};

const SOFTWARE_APP_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Comparador Real de Renda Fixa (Pós-IR e Inflação)",
  description:
    "Compare CDB, LCI/LCA e Tesouro IPCA+ lado a lado com IR regressivo, IOF para prazos menores que 30 dias, desconto do IPCA e taxa equivalente considerando cada aporte.",
  url: "https://rendaexata.com.br/comparador-renda-fixa/",
  applicationCategory: "FinanceApplication",
  operatingSystem: "Web",
  inLanguage: "pt-BR",
  isAccessibleForFree: true,
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "BRL",
  },
  publisher: {
    "@type": "Organization",
    name: "Renda Exata",
    url: "https://rendaexata.com.br/",
  },
};

export default function ComparadorRendaFixaPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(SOFTWARE_APP_JSON_LD),
        }}
      />

      <ToolHeader
        activeTool="renda-fixa"
        title="Comparador Real de Renda Fixa"
        subtitle="Coloque CDB, LCI/LCA e Tesouro IPCA+ lado a lado com IR regressivo, IOF, inflação (IPCA) e taxa equivalente líquida"
      />

      <main className="mx-auto max-w-7xl px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-8 lg:pb-8">
        <RendaFixaClient />
        <RendaFixaMethodology />
        <RendaFixaGuide />
        <RendaFixaFaq />
        <ToolFooter note="Simulação com juros compostos diários (convenção 365 dias corridos e exibição equivalente em 252 dias úteis), IR regressivo e IOF oficial (Decreto nº 6.306/2007). Não considera taxa B3, marcação a mercado ou variação futura de CDI/IPCA." />
      </main>
    </div>
  );
}
