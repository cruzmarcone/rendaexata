"use client";

import React, { useEffect, useState } from "react";

const STORAGE_KEY = "rendaexata_cookie_consent";
type ConsentChoice = "accepted" | "essential";

function applyConsent(choice: ConsentChoice) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") {
    return;
  }
  const value = choice === "accepted" ? "granted" : "denied";
  window.gtag("consent", "update", {
    analytics_storage: value,
    ad_storage: value,
    ad_user_data: value,
    ad_personalization: value,
  });
}

export function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "accepted" || saved === "essential") {
        applyConsent(saved);
      } else {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }

    const handleOpen = () => setVisible(true);
    window.addEventListener("rendaexata:open-cookie-prefs", handleOpen);
    return () => {
      window.removeEventListener("rendaexata:open-cookie-prefs", handleOpen);
    };
  }, []);

  const choose = (choice: ConsentChoice) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, choice);
    } catch {
      // Ignora erro de storage indisponível (navegação privada restrita)
    }
    applyConsent(choice);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Preferências de cookies"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-xl backdrop-blur-md sm:inset-x-6 sm:bottom-5 sm:p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
        <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
          Os cálculos rodam 100% no seu navegador. Com sua permissão, usamos
          cookies de medição (GA4, sem valores financeiros) e publicidade
          (Google AdSense) para manter o site gratuito. Veja a{" "}
          <a
            href="/privacidade/"
            className="font-semibold text-emerald-700 underline underline-offset-2 hover:text-emerald-800"
          >
            Política de Privacidade
          </a>
          .
        </p>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => choose("essential")}
            className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:flex-none"
          >
            Apenas essenciais
          </button>
          <button
            type="button"
            onClick={() => choose("accepted")}
            className="flex-1 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 sm:flex-none"
          >
            Aceitar cookies
          </button>
        </div>
      </div>
    </div>
  );
}
