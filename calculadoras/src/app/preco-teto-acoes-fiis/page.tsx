import type { Metadata } from "next";
import React from "react";
import { ToolHeader } from "@/components/shared/ToolHeader";
import { ToolFooter } from "@/components/shared/ToolFooter";
import { PrecoTetoClient } from "@/components/preco-teto/PrecoTetoClient";
import { PrecoTetoMethodology } from "@/components/preco-teto/PrecoTetoMethodology";
import { PrecoTetoGuide } from "@/components/preco-teto/PrecoTetoGuide";
import { PrecoTetoFaq } from "@/components/preco-teto/PrecoTetoFaq";

export const metadata: Metadata = {
  title: "Preço Teto Bazin, Graham e Bola de Neve | Renda Exata",
  description:
    "Calcule o Preço Teto Bazin, Preço Justo Graham, margem de segurança e o Magic Number de ações e FIIs com simulação de reinvestimento de dividendos.",
  keywords: [
    "calculadora preço teto Bazin",
    "preço justo Graham",
    "magic number FIIs",
    "efeito bola de neve dividendos",
    "margem de segurança ações",
  ],
  alternates: {
    canonical: "https://rendaexata.com.br/preco-teto-acoes-fiis/",
  },
  openGraph: {
    title: "Preço Teto Bazin, Graham e Bola de Neve | Renda Exata",
    description:
      "Calcule o Preço Teto Bazin, Preço Justo Graham, margem de segurança e o Magic Number de ações e FIIs com simulação mensal.",
    url: "https://rendaexata.com.br/preco-teto-acoes-fiis/",
    siteName: "Renda Exata",
    locale: "pt_BR",
    type: "website",
    images: [
      {
        url: "https://rendaexata.com.br/og-image.png",
        width: 1200,
        height: 630,
        alt: "Renda Exata — Calculadora de Preço Teto e Efeito Bola de Neve",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Preço Teto Bazin, Graham e Bola de Neve | Renda Exata",
    description:
      "Calcule o Preço Teto Bazin, Preço Justo Graham e o Magic Number de ações e FIIs gratuitamente e sem cadastro.",
    images: ["https://rendaexata.com.br/og-image.png"],
  },
};

const SOFTWARE_APP_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Calculadora de Preço Teto e Efeito Bola de Neve (Ações e FIIs)",
  description:
    "Calcule o Preço Teto Bazin, o Preço Justo Graham para ações, a margem de segurança e o Magic Number com simulação mês a mês de reinvestimento de dividendos.",
  url: "https://rendaexata.com.br/preco-teto-acoes-fiis/",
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

export default function PrecoTetoPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(SOFTWARE_APP_JSON_LD),
        }}
      />

      <ToolHeader
        activeTool="preco-teto"
        title="Calculadora de Preço Teto e Bola de Neve"
        subtitle="Avalie ações e FIIs com Bazin, Graham, Margem de Segurança e projete o Magic Number mês a mês"
      />

      <main className="mx-auto max-w-7xl px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-8 lg:pb-8">
        <PrecoTetoClient />
        <PrecoTetoMethodology />
        <PrecoTetoGuide />
        <PrecoTetoFaq />
        <ToolFooter note="Projeção educativa assumindo cotação e proventos constantes com reinvestimento integral e controle de caixa residual. Não inclui imposto sobre JCP (15% na fonte), ganho de capital ou análise qualitativa do ativo." />
      </main>
    </div>
  );
}
