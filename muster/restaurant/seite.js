/* Musterseite Wirtshaus. Ohne Bibliothek, ohne Verbindung nach außen. */
(function () {
    'use strict';
    var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
    var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches || /ruhig=1/.test(location.search);
    var knopf = $('#menue-knopf'), menue = $('#menue');
    knopf.addEventListener('click', function () { knopf.setAttribute('aria-expanded', String(menue.classList.toggle('offen'))); });
    menue.addEventListener('click', function () { menue.classList.remove('offen'); knopf.setAttribute('aria-expanded', 'false'); });
    var anfrage = $('#anfrage-form');
    anfrage.addEventListener('submit', function (e) { e.preventDefault(); if (!anfrage.reportValidity()) return; var ok = $('#anfrage-ok'); ok.hidden = false; ok.focus(); });
    var tisch = $('#tisch'), bilder = $$('#fotos img'), gaenge = $$('.gang'), knoepfe = $$('.zeiten button'), jetzt = 1;
    function zeige(n) {
        if (n === jetzt) return; jetzt = n; tisch.dataset.gang = n;
        bilder.forEach(function (b, i) { b.classList.toggle('da', i === n - 1); });
        knoepfe.forEach(function (k) { k.setAttribute('aria-pressed', String(+k.dataset.gang === n)); });
        $('#uhr').textContent = gaenge[n - 1].dataset.zeit; $('#uhr-name').textContent = gaenge[n - 1].dataset.name;
    }
    function messen() {
        var grenze = innerWidth > 1000 ? innerHeight * 0.55 : tisch.getBoundingClientRect().bottom + innerHeight * 0.25, n = 1;
        gaenge.forEach(function (g, i) { if (g.getBoundingClientRect().top < grenze) n = i + 1; });
        zeige(n);
    }
    knoepfe.forEach(function (k) { k.addEventListener('click', function () { var g = gaenge[+k.dataset.gang - 1]; scrollTo({ top: g.getBoundingClientRect().top + scrollY - innerHeight * 0.3, behavior: ruhig ? 'auto' : 'smooth' }); }); });
    addEventListener('scroll', messen, { passive: true }); addEventListener('resize', messen); messen();

})();
