"use client";

import React from "react";

export function CookiePrefsButton() {
  return (
    <button
      type="button"
      onClick={() => {
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("rendaexata:open-cookie-prefs"));
        }
      }}
      className="transition-colors hover:text-slate-900 underline underline-offset-2"
    >
      Preferências de cookies
    </button>
  );
}
