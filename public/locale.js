// All pages support a shareable ?lang= link, with browser language as the default.
(() => {
  document.documentElement.className = "localized";
  const explicit = new URLSearchParams(location.search).get("lang");
  const preferences = [explicit, ...(navigator.languages ?? []), navigator.language];
  for (const preference of preferences) {
    const base = preference?.toLowerCase().split("-")[0];
    if (base === "pt" || base === "en" || base === "es") {
      document.documentElement.lang = base === "pt" ? "pt-BR" : base;
      break;
    }
  }
})();
