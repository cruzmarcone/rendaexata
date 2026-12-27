import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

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
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "https://rendaexata.com.br/amortizar-ou-investir/",
  },
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%230F172A'/%3E%3Cpath d='M8 21l5-5 4 4 7-9' fill='none' stroke='%2310B981' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E",
  },
  openGraph: {
    title: "Amortizar Financiamento ou Investir? | Renda Exata",
    description:
      "Simulador financeiro completo para comparar amortização (SAC/Price) vs investimento em Renda Fixa.",
    url: "https://rendaexata.com.br/amortizar-ou-investir/",
    siteName: "Renda Exata",
    locale: "pt_BR",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={inter.variable}>
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900">
        {children}
      </body>
    </html>
  );
}
