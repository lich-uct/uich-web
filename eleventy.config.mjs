import { HtmlBasePlugin } from "@11ty/eleventy";
import yaml from "js-yaml";

const MAIL_SVG =
  '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3.5 6.5 12 13l8.5-6.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>';

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const splitAuthors = (a) => String(a || "").split("; ").map((x) => x.trim()).filter(Boolean);

export default function (eleventyConfig) {
  // Data v YAML (_data/*.yaml)
  eleventyConfig.addDataExtension("yaml,yml", (contents) => yaml.load(contents));

  // Statické soubory
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/files": "files" });

  // Web může běžet v podadresáři (GitHub Pages: /uich-web/). Odkazy začínající „/“ se upraví automaticky.
  eleventyConfig.addPlugin(HtmlBasePlugin);

  // Escapování ve výchozím stavu; HTML z dat je nutné označit filtrem „safe“.
  eleventyConfig.setNunjucksEnvironmentOptions({ autoescape: true, throwOnUndefined: false });

  // Obálka pro e-mail: odkaz mailto, adresa jen v bublině (title), bez JavaScriptu.
  eleventyConfig.addShortcode("mail", (addr, label, cls = "mail ic") =>
    `<a class="${esc(cls)}" href="mailto:${esc(addr)}" title="${esc(addr)}" aria-label="Napsat e-mail: ${esc(label)}">${MAIL_SVG}</a>`,
  );

  // Iniciály do kolečka u karty člověka
  eleventyConfig.addFilter("initials", (n) =>
    String(n)
      .replace(/(prof\.|doc\.|Ing\.|Mgr\.|M\.Sc\.|Ph\.D\.|,)/g, "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join(""),
  );

  // Autoři: nejvýše tři, pak „et al.“
  eleventyConfig.addFilter("authors3", (a) => {
    const x = splitAuthors(a);
    return x.length > 3 ? x.slice(0, 3).join("; ") + " et al." : x.join("; ");
  });

  // Filtrování publikací podle stránky filtru (vse / chemoinformatika / bioinformatika / dalsi)
  eleventyConfig.addFilter("pubsFor", (pubs, key) =>
    (pubs || []).filter((p) => key === "vse" || (key === "dalsi" ? !p.skupina : p.skupina === key)),
  );

  // Publikace jednoho člověka (podle tvaru jména v seznamu autorů)
  eleventyConfig.addFilter("pubsOf", (pubs, author) =>
    (pubs || []).filter((p) => author && splitAuthors(p.autori).includes(author)),
  );

  eleventyConfig.addFilter("pubsByDoi", (pubs, dois) =>
    (dois || []).map((d) => (pubs || []).find((p) => p.doi === d)).filter(Boolean),
  );

  // Seskupení podle roku, sestupně
  eleventyConfig.addFilter("byYear", (pubs) => {
    const years = [...new Set((pubs || []).map((p) => p.rok))].sort((a, b) => b - a);
    return years.map((y) => ({ year: y, items: pubs.filter((p) => p.rok === y) }));
  });

  eleventyConfig.addFilter("where", (arr, key, val) => (arr || []).filter((x) => x[key] === val));
  // seřadí položky podle zadaného pořadí klíčů; nevyjmenované zůstanou za nimi v původním pořadí
  eleventyConfig.addFilter("orderBy", (arr, key, order) => {
    const rank = (x) => { const i = order.indexOf(x[key]); return i < 0 ? order.length : i; };
    return (arr || []).map((x, i) => [x, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map((p) => p[0]);
  });

  // Drobečková navigace: řetězec rodičů od úvodní stránky
  eleventyConfig.addFilter("crumbs", (id, pages) => {
    const ch = [];
    let c = id;
    while (c && pages[c]) {
      ch.unshift(c);
      c = pages[c].parent;
    }
    if (id !== "uvod") ch.unshift("uvod");
    return ch;
  });

  eleventyConfig.addFilter("topOf", (id, pages) => {
    let c = id;
    while (pages[c] && pages[c].parent) c = pages[c].parent;
    return c;
  });

  // Data pro vyhledávání v publikacích (progresivní vylepšení)
  eleventyConfig.addFilter("searchText", (p) => [p.autori, p.nazev, p.casopis].join(" "));

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    pathPrefix: process.env.PATH_PREFIX || "/",
    templateFormats: ["njk", "md"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
}
