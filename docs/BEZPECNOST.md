# Bezpečnost a nasazení na server

Shrnutí pro správce webu. Web je **čistě statický**: hotové soubory HTML, CSS, obrázky a písma. Na serveru neběží žádný kód, nejsou tu formuláře, přihlašování, databáze ani cookies.

## Co web obsahuje

| Co | Stav |
|---|---|
| Kód na serveru (PHP, Node…) | žádný, jen statické soubory |
| Cookies, analytika, sledování | žádné |
| Vnější zdroje (CDN, Google Fonts, skripty třetích stran) | žádné, vše je uložené na webu (písma Syne a Open Sans pod licencí OFL) |
| Vnější vložený obsah | jediný: kalendář Google (iframe) na stránce `/studium/studuji/studovna/` |
| JavaScript | jeden vlastní soubor `assets/js/web.js` (asi 3 kB, bez knihoven): mobilní menu, filtry podle skupin a vyhledávání v publikacích. Nic nestahuje, nepoužívá `eval` ani `innerHTML`, pracuje jen s obsahem stránky. Bez něj se texty i odkazy zobrazí celé, nefungují jen filtry a menu na mobilu |
| Vložený (inline) JavaScript, atributy `on…`, `style=""` | žádné, kontroluje se automaticky při každém sestavení (`npm run check`) |
| Formuláře | žádné |

Kalendář Google si při načtení v rámci svého iframu může ukládat vlastní cookies (na doméně google.com). Pokud to není žádoucí, lze iframe nahradit obyčejným odkazem na veřejný kalendář.

## Doporučené hlavičky HTTP

Každá stránka už obsahuje Content-Security-Policy jako `<meta>` (soubor `src/_data/csp.js`). Hlavička ze serveru je ale silnější (umí i `frame-ancestors`), proto doporučujeme nastavit:

```
Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; frame-src https://calendar.google.com; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
Strict-Transport-Security: max-age=31536000
```

Politika nepovoluje nic kromě souborů z vlastního webu a kalendáře Google v iframu; nepotřebuje `'unsafe-inline'` ani `'unsafe-eval'`.

### Apache (.htaccess nebo konfigurace virtuálního hostitele)

```apache
<IfModule mod_headers.c>
  Header always set Content-Security-Policy "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; frame-src https://calendar.google.com; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
  Header always set X-Content-Type-Options "nosniff"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=(), interest-cohort=()"
  Header always set Strict-Transport-Security "max-age=31536000"
</IfModule>
ErrorDocument 404 /404.html

# Staré adresy (301 místo přesměrovacích stránek)
RedirectMatch 301 ^/vyzkum/skupiny/?$ /vyzkum/
RedirectMatch 301 ^/vyzkum/chemoinformatika/publikace/?$ /vyzkum/publikace/
RedirectMatch 301 ^/vyzkum/chemoinformatika/software/?$ /vyzkum/software/
RedirectMatch 301 ^/vyzkum/chemoinformatika/?$ /vyzkum/skupiny/chemoinformatika/
RedirectMatch 301 ^/studium/bioinformatika/?$ /studium/zdroje/
RedirectMatch 301 ^/mapa/?$ /kontakt/
```

### nginx

```nginx
add_header Content-Security-Policy "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; frame-src https://calendar.google.com; base-uri 'none'; form-action 'none'; frame-ancestors 'none'" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), interest-cohort=()" always;
add_header Strict-Transport-Security "max-age=31536000" always;
error_page 404 /404.html;

rewrite ^/vyzkum/skupiny/?$ /vyzkum/ permanent;
rewrite ^/vyzkum/chemoinformatika/publikace/?$ /vyzkum/publikace/ permanent;
rewrite ^/vyzkum/chemoinformatika/software/?$ /vyzkum/software/ permanent;
rewrite ^/vyzkum/chemoinformatika/?$ /vyzkum/skupiny/chemoinformatika/ permanent;
rewrite ^/studium/bioinformatika/?$ /studium/zdroje/ permanent;
rewrite ^/mapa/?$ /kontakt/ permanent;
```

Bez nastavení serveru fungují přesměrování i tak: pro každou starou adresu se generuje malá stránka s `<meta http-equiv="refresh">` (seznam v `src/_data/site.js`, položka `redirects`).

## Jak se web sestavuje

- Generátor [Eleventy](https://www.11ty.dev/) 3 (Node.js) běží jen při sestavení, na server se nahrává jen výsledná složka `_site`.
- Závislosti pro sestavení jsou dvě (`@11ty/eleventy`, `js-yaml`), s pevnými verzemi v `package-lock.json`.
- GitHub Actions při každé změně web sestaví a zkontroluje (`npm run check`: nefunkční odkazy, vnější zdroje, vložené skripty a styly). Z větve `main` výsledek nasadí na GitHub Pages a zároveň ho nabídne ke stažení jako artefakt `web-pro-server` (sestavený pro kořen domény, připravený k nahrání na server VŠCHT).
