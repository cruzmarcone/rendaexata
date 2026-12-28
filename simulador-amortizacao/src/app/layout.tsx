import type { Metadata } from "next";
import Script from "next/script";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-plus-jakarta",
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
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%230F172A'/%3E%3Cpath d='M7 11h14.4L25 14.6H7V11z' fill='%2310B981'/%3E%3Crect x='7' y='17.4' width='18' height='3.6' rx='1.2' fill='%23059669'/%3E%3C/svg%3E",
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} ${plusJakartaSans.variable}`}
    >
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900">
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-C3QP3M9JXK"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-C3QP3M9JXK');
          `}
        </Script>
        {children}
      </body>
    </html>
  );
}
