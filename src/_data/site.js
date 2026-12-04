// Struktura webu: názvy stránek, jejich adresy a hlavní menu.
// Adresy odpovídají povinnému členění webů ústavů FCHT (O ústavu · Studium · Výzkum · Kontakt).

// id: { title, parent, url }
const pages = {
  uvod: { title: "Úvodní stránka", parent: "", url: "/" },
  "o-ustavu": { title: "O ústavu", parent: "", url: "/o-ustavu/" },
  profil: { title: "Profil a historie", parent: "o-ustavu", url: "/o-ustavu/profil/" },
  lide: { title: "Lidé", parent: "o-ustavu", url: "/o-ustavu/lide/" },
  partneri: { title: "Partneři a spolupráce", parent: "o-ustavu", url: "/o-ustavu/partneri/" },
  studium: { title: "Studium", parent: "", url: "/studium/" },
  "co-je-bioinformatika": { title: "Co je bioinformatika", parent: "studium", url: "/studium/chci-studovat/" },
  "proc-my": { title: "Proč právě my", parent: "studium", url: "/studium/proc-prave-my/" },
  bakalarske: { title: "Bakalářské studium", parent: "studium", url: "/studium/bakalarske/" },
  magisterske: { title: "Magisterské studium", parent: "studium", url: "/studium/magisterske/" },
  "double-degree": { title: "Double degree", parent: "studium", url: "/studium/double-degree/" },
  doktorske: { title: "Doktorské studium", parent: "studium", url: "/studium/doktorske/" },
  "zaverecne-prace": { title: "Závěrečné práce", parent: "studium", url: "/studium/zaverecne-prace/" },
  "pro-studenty": { title: "Pro naše studenty", parent: "studium", url: "/studium/studuji/" },
  studovna: { title: "Studovna B1322", parent: "pro-studenty", url: "/studium/studuji/studovna/" },
  zdroje: { title: "Výukové zdroje", parent: "studium", url: "/studium/zdroje/" },
  faq: { title: "Časté dotazy", parent: "studium", url: "/studium/caste-dotazy/" },
  vyzkum: { title: "Výzkum", parent: "", url: "/vyzkum/" },
  "skupina-chemoinformatika": { title: "Chemoinformatika", parent: "vyzkum", url: "/vyzkum/skupiny/chemoinformatika/" },
  "skupina-bioinformatika": { title: "Bioinformatika", parent: "vyzkum", url: "/vyzkum/skupiny/bioinformatika/" },
  publikace: { title: "Publikace", parent: "vyzkum", url: "/vyzkum/publikace/" },
  software: { title: "Software a data", parent: "vyzkum", url: "/vyzkum/software/" },
  projekty: { title: "Projekty", parent: "vyzkum", url: "/vyzkum/projekty/" },
  kontakt: { title: "Kontakt", parent: "", url: "/kontakt/" },
  "mapa-webu": { title: "Mapa webu", parent: "", url: "/mapa-webu/" },
};

// Hlavní menu: položka horní úrovně a její rozbalovací podmenu.
const nav = [
  { id: "o-ustavu", title: "O ústavu", items: [["profil", "Profil a historie"], ["lide", "Lidé"], ["partneri", "Partneři a spolupráce"]] },
  {
    id: "studium", title: "Studium", items: [
      ["co-je-bioinformatika", "Co je bioinformatika"], ["proc-my", "Proč právě my"], ["studium", "Přehled studia"],
      ["bakalarske", "Bakalářské"], ["magisterske", "Magisterské"], ["double-degree", "Magisterské Double degree"],
      ["doktorske", "Doktorské"], ["zaverecne-prace", "Závěrečné práce"], ["pro-studenty", "Pro naše studenty"],
      ["zdroje", "Výukové zdroje"], ["faq", "Časté dotazy"],
    ],
  },
  { id: "vyzkum", title: "Výzkum", items: [["vyzkum", "Výzkum na ústavu"], ["publikace", "Publikace"], ["software", "Software a data"], ["projekty", "Projekty"]] },
  { id: "kontakt", title: "Kontakt", items: [] },
];

// Výzkumné skupiny (klíč = hodnota pole „skupina“ v datech).
const groups = {
  chemoinformatika: { name: "Chemoinformatika", page: "skupina-chemoinformatika" },
  bioinformatika: { name: "Bioinformatika", page: "skupina-bioinformatika" },
};

// Oblasti výukových zdrojů v pořadí sekcí na stránce (css = barevné schéma).
const resourceAreas = [
  { key: "bioinformatika", name: "Bioinformatika", css: "bio" },
  { key: "datova-analyza", name: "Datová analýza", css: "ml" },
  { key: "chemoinformatika", name: "Chemoinformatika", css: "chem" },
];

// Vybrané publikace na stránce skupiny Chemoinformatika (podle DOI).
const selectedPubs = {
  chemoinformatika: [
    "10.1021/jacs.6c05055", "10.1021/acs.jcim.5c01985", "10.1186/s13321-024-00908-y",
    "10.1021/acs.jcim.3c00434", "10.1186/s13321-021-00550-y",
  ],
};

// Přesměrování ze starých adres (vygeneruje se stránka s <meta http-equiv="refresh">).
// Na serveru VŠCHT je lepší nastavit skutečné přesměrování 301, viz docs/BEZPECNOST.md.
const redirects = [
  { from: "/vyzkum/skupiny/", to: "/vyzkum/" },
  { from: "/vyzkum/chemoinformatika/", to: "/vyzkum/skupiny/chemoinformatika/" },
  { from: "/vyzkum/chemoinformatika/publikace/", to: "/vyzkum/publikace/" },
  { from: "/vyzkum/chemoinformatika/software/", to: "/vyzkum/software/" },
  { from: "/studium/bioinformatika/", to: "/studium/zdroje/" },
  { from: "/mapa/", to: "/kontakt/" },
];

module.exports = {
  name: "Ústav informatiky a chemie",
  lang: "cs",
  pages, nav, groups, resourceAreas, selectedPubs, redirects,
};
