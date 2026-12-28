import React from "react";
import { SimulatorClient } from "@/components/SimulatorClient";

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

export default function HomePage() {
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
