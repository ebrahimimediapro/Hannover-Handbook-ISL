/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Copyleft 🄯 2026 ISL and contributors — reading pages: question cards and the steps checklist.
   - A link to a section (#id, e.g. from the search) opens its card.
   - «همه را باز کن» opens every card; printing opens them all too.
   - Each step can be ticked; ticks are kept in this browser only (localStorage). */
(function () {
  "use strict";
  var FA = "۰۱۲۳۴۵۶۷۸۹";
  function fa(n) { return String(n).replace(/\d/g, function (d) { return FA[d]; }); }

  function openFor(hash) {
    if (!hash || hash.length < 2) return;
    var target = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!target) return;
    for (var el = target; el; el = el.parentElement) if (el.tagName === "DETAILS") el.open = true;
    requestAnimationFrame(function () { target.scrollIntoView({ block: "start" }); });
  }

  function store(key, value) {
    try { if (value === undefined) return JSON.parse(localStorage.getItem(key) || "[]"); localStorage.setItem(key, JSON.stringify(value)); }
    catch (e) { return []; }
  }

  function checklist() {
    var list = document.querySelector("ol.isl-procedure");
    if (!list) return;
    var key = "isl-steps:" + location.pathname, done = store(key);
    if (!Array.isArray(done)) done = [];
    var items = Array.prototype.filter.call(list.children, function (li) { return li.tagName === "LI"; });
    var card = list.closest("details.isl-q");
    var hint = card && card.querySelector(".isl-q__hint");
    var bar = document.createElement("div");
    bar.className = "isl-progress";
    bar.innerHTML = '<span class="isl-progress__bar"><span></span></span><span class="isl-progress__text" aria-live="polite"></span>';
    list.parentNode.insertBefore(bar, list);
    list.classList.add("isl-procedure--js");

    function update() {
      var n = items.filter(function (li) { return li.classList.contains("is-done"); }).length;
      var text = n === items.length ? "همه قدم‌ها انجام شد 🎉" : fa(n) + " از " + fa(items.length) + " قدم انجام شد";
      bar.querySelector(".isl-progress__text").textContent = n ? text : "هر قدم را که انجام دادید تیک بزنید";
      bar.querySelector(".isl-progress__bar span").style.width = (100 * n / items.length) + "%";
      if (hint) hint.textContent = n ? fa(n) + " از " + fa(items.length) + " قدم" : fa(items.length) + " قدم";
      store(key, items.map(function (li, i) { return li.classList.contains("is-done") ? i : -1; }).filter(function (i) { return i >= 0; }));
    }

    items.forEach(function (li, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "isl-check";
      b.innerHTML = '<span class="isl-check__n">' + fa(i + 1) + '</span><span class="isl-check__ok" aria-hidden="true">✓</span>';
      b.setAttribute("aria-label", "قدم " + fa(i + 1) + " انجام شد");
      var on = done.indexOf(i) >= 0;
      li.classList.toggle("is-done", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.addEventListener("click", function () {
        var now = !li.classList.contains("is-done");
        li.classList.toggle("is-done", now);
        b.setAttribute("aria-pressed", now ? "true" : "false");
        update();
      });
      li.insertBefore(b, li.firstChild);
    });
    update();
  }

  function init() {
    var cards = document.querySelectorAll("details.isl-q");
    if (!cards.length) return;
    var all = document.querySelector(".isl-openall");
    if (all) {
      all.hidden = false;
      all.addEventListener("click", function () {
        var open = Array.prototype.some.call(cards, function (d) { return !d.open; });
        cards.forEach(function (d) { d.open = open; });
        all.textContent = open ? "همه را ببند" : "همه را باز کن";
      });
    }
    checklist();
    openFor(location.hash);
    window.addEventListener("hashchange", function () { openFor(location.hash); });
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (a && a.getAttribute("href") === location.hash) openFor(location.hash);
    });
    window.addEventListener("beforeprint", function () { cards.forEach(function (d) { d.open = true; }); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
