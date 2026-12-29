import type { Metadata } from "next";
import Script from "next/script";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { CookieConsentBanner } from "@/components/shared/CookieConsentBanner";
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
  metadataBase: new URL("https://rendaexata.com.br"),
  robots: {
    index: true,
    follow: true,
  },
  other: {
    "google-adsense-account": "ca-pub-5641243092798094",
  },
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%230F172A'/%3E%3Cpath d='M7 11h14.4L25 14.6H7V11z' fill='%2310B981'/%3E%3Crect x='7' y='17.4' width='18' height='3.6' rx='1.2' fill='%23059669'/%3E%3C/svg%3E",
  },
  openGraph: {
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
    <html
      lang="pt-BR"
      className={`${inter.variable} ${plusJakartaSans.variable}`}
    >
      <head>
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5641243092798094"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900">
        <Script id="ga4-consent-default" strategy="beforeInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('consent', 'default', {
              analytics_storage: 'denied',
              ad_storage: 'denied',
              ad_user_data: 'denied',
              ad_personalization: 'denied',
              wait_for_update: 500
            });
            try {
              if (localStorage.getItem('rendaexata_cookie_consent') === 'accepted') {
                gtag('consent', 'update', {
                  analytics_storage: 'granted',
                  ad_storage: 'granted',
                  ad_user_data: 'granted',
                  ad_personalization: 'granted'
                });
              }
            } catch (e) {}
            gtag('js', new Date());
            gtag('config', 'G-C3QP3M9JXK');
          `}
        </Script>
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-C3QP3M9JXK"
          strategy="afterInteractive"
        />
        {children}
        <CookieConsentBanner />
      </body>
    </html>
  );
}
