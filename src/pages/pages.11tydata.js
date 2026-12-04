// Všechny stránky v této složce: rozvržení, adresa a název podle _data/site.js (podle „id“ ve front matter).
module.exports = {
  layout: "layouts/base.njk",
  eleventyComputed: {
    permalink: (d) => d.site.pages[d.id].url,
    title: (d) => d.site.pages[d.id].title,
    navId: (d) => d.id,
  },
};
