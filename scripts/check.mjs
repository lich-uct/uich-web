// Kontrola vygenerovaného webu (_site): spusťte po „npm run build“ příkazem „npm run check“.
// - interní odkazy a obrázky vedou na existující soubory (včetně kotev #...)
// - stránky nenačítají nic z cizích serverů (výjimka: kalendář Google na stránce Studovna)
// - žádný vložený JavaScript, atributy on* ani style="" (kvůli přísné CSP)
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";

const ROOT = resolve("_site");
const PREFIX = (process.env.PATH_PREFIX || "/").replace(/\/?$/, "/");
const ALLOWED_FRAMES = ["https://calendar.google.com/"];

const files = [];
(function walk(d) {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith(".html")) files.push(p);
  }
})(ROOT);

const ids = new Map();
const htmlOf = new Map();
for (const f of files) {
  const h = readFileSync(f, "utf8");
  htmlOf.set(f, h);
  ids.set(f, new Set([...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
}

const errors = [];
const target = (from, url) => {
  let [path, hash] = url.split("#");
  let file;
  if (path === "") file = from;
  else if (path.startsWith("/")) {
    if (!path.startsWith(PREFIX)) return { err: "odkaz bez prefixu " + PREFIX };
    file = join(ROOT, path.slice(PREFIX.length));
  } else file = join(dirname(from), path);
  if (file.endsWith("/") || (existsSync(file) && statSync(file).isDirectory())) file = join(file, "index.html");
  return { file, hash };
};

for (const [f, h] of htmlOf) {
  const rel = f.slice(ROOT.length);
  if (/<script(?![^>]*\ssrc=)[^>]*>/i.test(h)) errors.push(`${rel}: vložený <script>`);
  if (/\son[a-z]+="/i.test(h)) errors.push(`${rel}: atribut on*`);
  if (/\sstyle="/i.test(h)) errors.push(`${rel}: atribut style=""`);
  for (const m of h.matchAll(/<(img|script|link|iframe|source|video|audio)\b[^>]*\s(?:src|href)="([^"]+)"/gi)) {
    const [, tag, url] = m;
    if (/^(https?:)?\/\//.test(url)) {
      if (tag.toLowerCase() === "iframe" && ALLOWED_FRAMES.some((a) => url.startsWith(a))) continue;
      if (tag.toLowerCase() === "link" && /rel="canonical"/.test(m[0])) continue;
      errors.push(`${rel}: vnější zdroj <${tag}> ${url}`);
    }
  }
  for (const m of h.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const url = m[1];
    if (/^(https?:|mailto:|tel:|data:)/.test(url)) continue;
    const t = target(f, url);
    if (t.err) { errors.push(`${rel}: ${url} (${t.err})`); continue; }
    if (!existsSync(t.file)) { errors.push(`${rel}: nefunkční odkaz ${url}`); continue; }
    if (t.hash && t.file.endsWith(".html") && !ids.get(t.file)?.has(t.hash)) errors.push(`${rel}: chybí kotva ${url}`);
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  console.error(`\n${errors.length} problémů`);
  process.exit(1);
}
console.log(`OK: ${files.length} stránek zkontrolováno`);
