import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync, statSync } from "node:fs";
import { runInNewContext } from "node:vm";

const page = name => new URL("../public/" + name, import.meta.url);
const read = name => readFileSync(page(name), "utf8");
const locales = ["pt-BR", "en", "es"];
const landing = read("index.html");
const fallback = "https://treb.la/";
const listings = {
  ios: "https://apps.apple.com/br/app/test/id123456789",
  android: "https://play.google.com/store/apps/details?id=trebla.pulso"
};

function chooseLanguage(search, languages) {
  const document = { documentElement: { lang: "pt-BR" } };
  runInNewContext(read("locale.js"), {
    document, URLSearchParams, location: { search }, navigator: { languages }
  });
  return document.documentElement.lang;
}

function renderStores(lang, addresses) {
  const links = {};
  for (const [id, href] of Object.entries(addresses)) {
    links[id] = {
      href, small: {},
      querySelector(selector) { assert.equal(selector, "small"); return this.small; },
      setAttribute(name, value) { this[name] = value; },
      replaceChildren(image) { this.image = image; }
    };
  }
  const document = {
    documentElement: { lang },
    getElementById: id => links[id],
    querySelector: () => ({})
  };
  runInNewContext(read("stores.js"), { document, URL, Image: class {} });
  return links;
}

test("Browser preferences, regional variants, explicit links and fallback", () => {
  assert.equal(chooseLanguage("", ["fr", "es-MX"]), "es");
  assert.equal(chooseLanguage("", ["pt-PT", "en"]), "pt-BR");
  assert.equal(chooseLanguage("?lang=en", ["pt-BR"]), "en");
  assert.equal(chooseLanguage("?lang=bad", ["en-US"]), "en");
  assert.equal(chooseLanguage("", ["de"]), "pt-BR");
});

test("Both destinations are placeholders or official store listings", () => {
  const anchors = Array.from(landing.matchAll(/<a href="([^"]+)" id="([^"]+)"/g));
  assert.deepEqual(anchors.map(([, , id]) => id), ["ios", "android"]);
  assert.equal(landing.match(/<a /g).length, 2);
  const addresses = Object.fromEntries(anchors.map(([, href, id]) => [id, href]));
  if (addresses.android !== fallback) {
    const play = new URL(addresses.android);
    assert.deepEqual(play.searchParams.getAll("id"), ["trebla.pulso"]);
  }
  for (const [id, link] of Object.entries(renderStores("pt-BR", addresses))) {
    if (!link.image) assert.equal(link.href, fallback, id);
  }
});

test("Each badge can go live independently and uses its own locale", () => {
  for (const lang of locales) {
    for (const ios of [fallback, listings.ios]) {
      for (const android of [fallback, listings.android]) {
        const links = renderStores(lang, { ios, android });
        for (const [id, link] of Object.entries(links)) {
          if (link.href === fallback) {
            assert.equal(link.image, undefined);
            assert.match(link["aria-label"], /Trebla/);
            assert.equal(link.small.textContent, { "pt-BR": "Em breve", en: "Coming soon", es: "Próximamente" }[lang]);
          } else {
            const file = id === "ios" ? "app-store-" + lang + ".svg" : "google-play-" + lang + ".png";
            assert.equal(link.image.src, "./assets/" + file);
            assert.ok(link.image.alt);
            assert.ok(statSync(page(link.image.src)).size > 0);
          }
        }
      }
    }
  }
});

test("Relative links stay under /lp/ and resolve to real files", () => {
  for (const name of ["index.html", "privacy/index.html", "support/index.html"]) {
    const documentURL = new URL(name, "https://im-pulso.github.io/lp/");
    for (const [, src] of read(name).matchAll(/(?:href|src)="([^"]+)"/g)) {
      const resource = new URL(src, documentURL);
      if (resource.origin !== documentURL.origin) continue;
      assert.ok(resource.pathname.startsWith("/lp/"));
      const file = resource.pathname.slice(4) || "index.html";
      assert.ok(statSync(page(file.endsWith("/") ? file + "index.html" : file)).isFile(), src);
    }
  }
});

test("Support and privacy can be read without JavaScript and link to each other", () => {
  for (const [name, other] of [["support", "privacy"], ["privacy", "support"]]) {
    const html = read(name + "/index.html");
    for (const lang of locales) {
      const article = html.split('<article lang="' + lang + '">')[1].split("</article>")[0];
      assert.ok(article.includes("hi@treb.la"));
      assert.ok(article.includes("../" + other + "/?lang=" + lang));
      assert.ok(html.includes('href="?lang=' + lang + '"'));
    }
  }
});

test("The landing page stays under 100 kB with both badges", () => {
  for (const lang of locales) {
    const files = ["index.html", "landing.css", "locale.js", "stores.js", "assets/icon.svg",
      "assets/pulso.svg", "assets/app-store-" + lang + ".svg", "assets/google-play-" + lang + ".png"];
    const bytes = files.reduce((sum, file) => sum + statSync(page(file)).size, 0);
    assert.ok(bytes < 100_000, lang + " " + bytes);
  }
});
