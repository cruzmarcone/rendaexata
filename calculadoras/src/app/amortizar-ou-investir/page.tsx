import type { Metadata } from "next";
import React from "react";
import { SimulatorClient } from "@/components/SimulatorClient";

export const metadata: Metadata = {
  title: "Amortizar Financiamento ou Investir? | Renda Exata",
  description:
    "Compare matematicamente se vale mais a pena usar dinheiro extra para amortizar seu financiamento (SAC ou Price) ou investir em Renda Fixa com cálculo de IR regressivo.",
  keywords: [
    "amortizar financiamento ou investir",
    "simulador amortização SAC Price",
    "reduzir prazo ou parcela",
    "calculadora financeira",
    "renda fixa vs financiamento",
  ],
  alternates: {
    canonical: "https://rendaexata.com.br/amortizar-ou-investir/",
  },
  openGraph: {
    title: "Amortizar Financiamento ou Investir? | Renda Exata",
    description:
      "Simulador financeiro completo para comparar amortização (SAC/Price) vs investimento em Renda Fixa.",
    url: "https://rendaexata.com.br/amortizar-ou-investir/",
    siteName: "Renda Exata",
    locale: "pt_BR",
    type: "website",
    images: [
      {
        url: "https://rendaexata.com.br/og-image.png",
        width: 1200,
        height: 630,
        alt: "Renda Exata — Simulador Amortizar Financiamento ou Investir",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Amortizar Financiamento ou Investir? | Renda Exata",
    description:
      "Simulador financeiro completo para comparar amortização (SAC/Price) vs investimento em Renda Fixa com cálculo de IR regressivo.",
    images: ["https://rendaexata.com.br/og-image.png"],
  },
};

const SOFTWARE_APP_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Simulador Amortizar Financiamento ou Investir?",
  description:
    "Compare matematicamente se vale mais a pena usar dinheiro extra para amortizar seu financiamento (SAC ou Price) ou investir em Renda Fixa com cálculo de IR regressivo.",
  url: "https://rendaexata.com.br/amortizar-ou-investir/",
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

export default function AmortizacaoPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(SOFTWARE_APP_JSON_LD),
        }}
      />
      <SimulatorClient />
    </>
  );
}
