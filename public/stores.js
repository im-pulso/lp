const language = document.documentElement.lang;
const copy = {
  "pt-BR": {
    ios: "Baixar na App Store",
    android: "Disponível no Google Play",
    soon: "Em breve",
    visit: "Visitar Trebla"
  },
  en: {
    ios: "Download on the App Store",
    android: "Get it on Google Play",
    soon: "Coming soon",
    visit: "Visit Trebla",
    description: "ABCDE hybrid workouts with illustrated steps and exercise videos. Pulso for iOS and Android."
  },
  es: {
    ios: "Consíguelo en el App Store",
    android: "Disponible en Google Play",
    soon: "Próximamente",
    visit: "Visitar Trebla",
    description: "Entrenamientos híbridos ABCDE con imágenes y vídeos de cada ejercicio. Pulso para iOS y Android."
  }
}[language];
if (copy.description) document.querySelector('meta[name="description"]').content = copy.description;

// Each store goes live independently when its href points at the listing.
for (const id of ["ios", "android"]) {
  const link = document.getElementById(id);
  const url = new URL(link.href);
  const isIOS = id === "ios";
  const listing = isIOS
    ? url.hostname === "apps.apple.com" && /\/app\/.*id\d+\/?$/.test(url.pathname)
    : url.hostname === "play.google.com" && url.pathname === "/store/apps/details" && url.searchParams.has("id");
  if (listing && url.protocol === "https:") {
    const badge = new Image();
    badge.src = "./assets/" + (isIOS ? "app-store-" + language + ".svg" : "google-play-" + language + ".png");
    badge.alt = copy[id];
    link.replaceChildren(badge);
  } else {
    link.querySelector("small").textContent = copy.soon;
    link.setAttribute("aria-label", copy.soon + " · " + (isIOS ? "iOS" : "Android") + " · " + copy.visit);
  }
}
