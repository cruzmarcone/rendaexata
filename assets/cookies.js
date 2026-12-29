(function () {
  var STORAGE_KEY = "rendaexata_cookie_consent";
  var BANNER_ID = "re-cookie-banner";

  function applyConsent(choice) {
    if (typeof window.gtag !== "function") return;
    var val = choice === "accepted" ? "granted" : "denied";
    window.gtag("consent", "update", {
      analytics_storage: val,
      ad_storage: val,
      ad_user_data: val,
      ad_personalization: val,
    });
  }

  function removeBanner() {
    var existing = document.getElementById(BANNER_ID);
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }
  }

  function saveChoice(choice) {
    try {
      window.localStorage.setItem(STORAGE_KEY, choice);
    } catch (e) {
      // Ignora erro de storage indisponível
    }
    applyConsent(choice);
    removeBanner();
  }

  function showBanner() {
    if (document.getElementById(BANNER_ID)) return;

    var privacyHref =
      window.location.pathname === "/" || window.location.pathname === "/index.html"
        ? "./privacidade/"
        : "../privacidade/";

    var wrapper = document.createElement("div");
    wrapper.id = BANNER_ID;
    wrapper.setAttribute("role", "dialog");
    wrapper.setAttribute("aria-live", "polite");
    wrapper.setAttribute("aria-label", "Preferências de cookies");
    wrapper.className =
      "fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-xl backdrop-blur-md sm:inset-x-6 sm:bottom-5 sm:p-5";

    wrapper.innerHTML =
      '<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-5">' +
      '<p class="text-xs leading-relaxed text-slate-600 sm:text-sm">' +
      'Os cálculos rodam 100% no seu navegador. Com sua permissão, usamos cookies de medição (GA4, sem valores financeiros) e publicidade (Google AdSense) para manter o site gratuito. Veja a ' +
      '<a href="' + privacyHref + '" class="font-semibold text-emerald-700 underline underline-offset-2 hover:text-emerald-800">Política de Privacidade</a>.' +
      "</p>" +
      '<div class="flex shrink-0 flex-wrap items-center gap-2">' +
      '<button type="button" data-cookie-choice="essential" class="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:flex-none">Apenas essenciais</button>' +
      '<button type="button" data-cookie-choice="accepted" class="flex-1 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 sm:flex-none">Aceitar cookies</button>' +
      "</div>" +
      "</div>";

    document.body.appendChild(wrapper);

    wrapper.querySelectorAll("[data-cookie-choice]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        saveChoice(btn.getAttribute("data-cookie-choice"));
      });
    });
  }

  function init() {
    var saved = null;
    try {
      saved = window.localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      saved = null;
    }
    if (saved === "accepted" || saved === "essential") {
      applyConsent(saved);
    } else {
      showBanner();
    }

    document.querySelectorAll("[data-cookie-prefs]").forEach(function (el) {
      el.addEventListener("click", function () {
        showBanner();
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
