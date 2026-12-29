const language = document.documentElement.lang;
document.title = document.querySelector('article[lang="' + language + '"] h1').textContent + " · Pulso";
document.querySelector('nav a[lang="' + language + '"]').setAttribute("aria-current", "page");
document.querySelector("header a").href += "?lang=" + language;
