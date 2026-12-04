// Interaktivní prvky webu (stejné chování jako v maketě):
// mobilní menu, filtry podle skupiny (Lidé, Software, Publikace),
// vyhledávání v publikacích a skrývání let bez výsledků.
// Skript nic nestahuje a pracuje jen s obsahem stránky.
(function () {
  "use strict";
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  // Mobilní menu
  var burger = $("#burger"), mn = $("#mn");
  if (burger && mn) {
    burger.addEventListener("click", function () {
      var open = mn.classList.toggle("open");
      burger.setAttribute("aria-expanded", open);
    });
  }

  // Sada tlačítek filtru; fn dostane zvolenou hodnotu (data-v)
  function chipset(el, fn) {
    if (!el) return;
    var chips = $$(".chip", el);
    chips.forEach(function (c) { c.setAttribute("aria-pressed", c.classList.contains("on")); });
    el.addEventListener("click", function (e) {
      var b = e.target.closest(".chip");
      if (!b) return;
      chips.forEach(function (c) {
        c.classList.toggle("on", c === b);
        c.setAttribute("aria-pressed", c === b);
      });
      fn(b.getAttribute("data-v"));
    });
  }

  // Lidé
  chipset($("#pchips"), function (v) {
    $$("#staff .per, #phd .per").forEach(function (x) {
      x.hidden = !(v === "all" || x.getAttribute("data-g") === v);
    });
  });

  // Software
  chipset($("#swchips"), function (v) {
    var n = 0;
    $$("#swlist > .card").forEach(function (x) {
      var ok = v === "all" || x.getAttribute("data-g") === v;
      x.hidden = !ok;
      if (ok) n++;
    });
    var empty = $("#swempty");
    if (empty) empty.hidden = n !== 0;
  });

  // Publikace: filtr podle skupiny + hledání ve všech autorech, názvu a časopisu
  var list = $("#publist"), q = $("#pubq");
  if (list && q) {
    var group = "all";
    var norm = function (s) {
      return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    };
    var items = $$("li[data-q]", list);
    items.forEach(function (li) { li._q = norm(li.getAttribute("data-q")); });
    var years = $$(".pyear", list), ynav = $("#ynav"), empty = $(".pempty", list);
    var draw = function () {
      var t = norm(q.value.trim()), shown = 0, ys = 0;
      items.forEach(function (li) {
        var ok = (group === "all" || li.getAttribute("data-g") === group) && (!t || li._q.indexOf(t) !== -1);
        li.hidden = !ok;
        if (ok) shown++;
      });
      years.forEach(function (sec) {
        var any = !!$("li[data-q]:not([hidden])", sec);
        sec.hidden = !any;
        if (any) ys++;
        if (ynav) {
          var a = $('a[href="#r' + sec.getAttribute("data-year") + '"]', ynav);
          if (a) a.hidden = !any;
        }
      });
      if (ynav) ynav.hidden = ys < 2;
      if (empty) empty.hidden = shown !== 0;
    };
    chipset($("#pubchips"), function (v) { group = v; draw(); });
    q.addEventListener("input", draw);
    if (q.value) draw();
  }
})();
