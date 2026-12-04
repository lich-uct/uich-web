# Web Ústavu informatiky a chemie VŠCHT Praha

Statický web ústavu postavený generátorem [Eleventy](https://www.11ty.dev/). Obsah a vzhled odpovídají odsouhlasené maketě. Každá stránka má vlastní adresu podle povinného členění webů ústavů FCHT (`/o-ustavu/…`, `/studium/…`, `/vyzkum/…`, `/kontakt/`).

- Interaktivní prvky jsou stejné jako v maketě (filtry podle skupin, vyhledávání v publikacích, mobilní menu). Obstarává je jeden vlastní skript `src/assets/js/web.js`.
- **Nic se nenačítá z cizích serverů** (písma i obrázky jsou ve webu). Výjimkou je kalendář Google na stránce Studovna B1322.
- Bezpečnost, doporučené hlavičky (CSP) a nasazení na server: [docs/BEZPECNOST.md](docs/BEZPECNOST.md).

## Kde co je

| Co chcete změnit | Soubor |
|---|---|
| Publikace | `src/_data/publikace.yaml` |
| Lidé (zaměstnanci, doktorandi) | `src/_data/lide.yaml` |
| Výukové zdroje | `src/_data/zdroje.yaml` |
| Software a data | `src/_data/software.yaml` |
| Texty stránek | `src/pages/*.njk` (HTML, jedna stránka = jeden soubor) |
| Menu, názvy a adresy stránek, filtry publikací, přesměrování | `src/_data/site.js` |
| Vzhled | `src/assets/css/style.css` |
| Obrázky, logo, plánek | `src/assets/img/` |

Soubory `.yaml` jdou upravit přímo na GitHubu (ikona tužky). Po uložení do větve `main` se web během pár minut sám sestaví a zveřejní. Když se v souboru udělá chyba (třeba špatné odsazení), sestavení selže, na webu zůstane poslední funkční verze a GitHub pošle e-mail.

## Jak přidat publikaci

Otevřete `src/_data/publikace.yaml` a na začátek seznamu (pod úvodní komentář) vložte nový záznam. Odsazení musí být přesně jako u ostatních (pomlčka, pak dvě mezery):

```yaml
- rok: 2027
  skupina: chemoinformatika
  autori: Novák, J.; Šícho, M.; Svozil, D.
  nazev: Název článku
  casopis: J. Cheminform.
  citace: 2027, 19 (1), 12
  doi: 10.1186/s13321-027-00001-x
```

- `skupina`: `chemoinformatika` nebo `bioinformatika`. Práce mimo obě skupiny řádek `skupina` nemají a zobrazí se jako „další práce ústavu“.
- `autori`: **všichni** autoři ve tvaru `Příjmení, I.` oddělení středníkem a mezerou. Na webu se ukážou první tři a „et al.“, ale vyhledávání a stránky autorů pracují se všemi.
- `doi` bez `https://doi.org/`. Když práce DOI nemá, napište místo něj `odkaz:` s celou adresou (odkaz na PDF se zobrazí jako „PDF“), nebo řádek vynechte.
- Obsahuje-li hodnota dvojtečku s mezerou nebo začíná uvozovkou či hranatou závorkou, dejte ji celou do uvozovek: `nazev: "Molpher: a tool"`.

Seznam se řadí podle roku sám. Počet publikací na stránce Výzkum se počítá automaticky. Nová publikace se objeví na stránce Publikace (filtr podle skupiny i vyhledávání) a u každého autora z ústavu.

### Stránky autorů

Každý člověk z `lide.yaml`, který má aspoň jednu publikaci, dostane stránku `/vyzkum/publikace/autor/<slug>/` se všemi svými pracemi. Přiřazení funguje podle pole `autor` (např. `Svozil, D.`): musí být napsané přesně stejně jako v seznamu autorů publikací.

## Jak změnit nebo přidat člověka

V `src/_data/lide.yaml` jsou dva seznamy, `zamestnanci` a `doktorandi`. Pořadí v souboru je pořadí na stránce.

```yaml
- jmeno: Mgr. Božena Klodová, Ph.D.
  role: vedoucí skupiny Bioinformatika
  skupina: bioinformatika
  telefony: 1234
  autor: Klodová, B.
  slug: klodova
```

- `telefony`: číslo profilu v telefonním seznamu VŠCHT (konec adresy `https://telefony.vscht.cz/cs/Person/1234`).
- `skupina`: u lidí mimo výzkumné skupiny řádek vynechte.
- `slug`: krátké jméno bez diakritiky do adresy stránky s publikacemi.
- Člověk se skupinou `chemoinformatika` se automaticky ukáže i mezi členy na stránce skupiny.

Kontakty v textech stránek (Kontakt, Závěrečné práce, Pro naše studenty…) jsou přímo v souborech v `src/pages/`. E-mail se vkládá zkratkou, která vykreslí ikonu obálky (adresa je jen v bublině a v odkazu, bez JavaScriptu):

```njk
{% mail "Martin.Sicho@vscht.cz", "Martin Šícho" %}
```

## Úprava textů stránek

Stránky jsou v `src/pages/` jako obyčejné HTML. Hlavička souboru (`id: …`) určuje, o kterou stránku jde; název a adresa se berou ze `src/_data/site.js`. Odkazy mezi stránkami pište od kořene webu, např. `<a href="/studium/bakalarske/">`. Na GitHub Pages i na jiném serveru se adresa upraví sama.

Nepoužívejte atributy `style="…"` ani vložené skripty: zakazuje je bezpečnostní politika (CSP) a kontrola při sestavení je odmítne. Pro odsazení jsou v CSS pomocné třídy (`mt0`, `mt18`, `mt22`…).

## Spuštění na vlastním počítači

Potřebujete [Node.js](https://nodejs.org/) 20 nebo novější.

```sh
npm ci          # jednou, nainstaluje Eleventy
npm start       # náhled na http://localhost:8080, při změně souboru se obnoví
npm run build   # sestaví web do složky _site
npm run check   # zkontroluje odkazy, vnější zdroje a zakázané vložené skripty
```

## Nasazení

Workflow `.github/workflows/web.yml` při každém pull requestu web sestaví a zkontroluje. Po sloučení do `main` ho nasadí na **GitHub Pages** a zároveň uloží artefakt **web-pro-server**: složku připravenou k nahrání na server VŠCHT (adresy od kořene domény).

Před prvním nasazením je potřeba v repozitáři zapnout GitHub Pages: *Settings → Pages → Build and deployment → Source: GitHub Actions*. U soukromého repozitáře to GitHub umožní jen u placeného nebo vzdělávacího tarifu organizace. Jinak lze repozitář zveřejnit, nebo používat jen artefakt pro server VŠCHT.

## Struktura

```
src/
  _data/          data (YAML) a nastavení webu (site.js, csp.js)
  _includes/      šablona stránky a opakované části (karta člověka, publikace)
  pages/          texty stránek
  generated/      stránky generované z dat: stránky autorů, přesměrování, 404
  assets/         CSS, písma, obrázky, skript (web.js)
scripts/check.mjs kontrola hotového webu
docs/             bezpečnost a nasazení
```
