/* Musterseite Trattoria. Ohne Bibliothek, ohne Verbindung nach außen. */
(function () {
    'use strict';
    var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
    var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches || /ruhig=1/.test(location.search);
    var knopf = $('#menue-knopf'), menue = $('#menue');
    knopf.addEventListener('click', function () { knopf.setAttribute('aria-expanded', String(menue.classList.toggle('offen'))); });
    menue.addEventListener('click', function () { menue.classList.remove('offen'); knopf.setAttribute('aria-expanded', 'false'); });
    var anfrage = $('#anfrage-form');
    anfrage.addEventListener('submit', function (e) { e.preventDefault(); if (!anfrage.reportValidity()) return; var ok = $('#anfrage-ok'); ok.hidden = false; ok.focus(); });
    var tisch = $('#tisch'), handy = matchMedia('(max-width:760px)'), NR = { klein: 1, mittel: 2, gross: 3 }, bilder = { klein: tisch.querySelector('img') }, jetzt = 'klein';
    var ALT = { mittel: 'Derselbe Tisch mit einem Teller Tagliatelle, Salat und einem Glas Weißwein', gross: 'Derselbe Tisch voll gedeckt mit Pizza, Pasta, Burrata, Auberginen, Tiramisù und Wein' };
    function hole(k, dann) {
        if (bilder[k]) { if (dann) dann(); return; }
        var b = new Image(); b.alt = ALT[k]; b.onload = function () { if (!bilder[k]) { bilder[k] = b; tisch.appendChild(b); } if (dann) requestAnimationFrame(dann); };
        b.src = 'bilder/hunger-' + NR[k] + (handy.matches ? '-handy' : '') + '.webp';
    }
    function decke() {
        var k = $('input[name=hunger]:checked').value; jetzt = k; tisch.dataset.zustand = k;
        $$('.satz').forEach(function (s) { s.hidden = s.dataset.hunger !== k; });
        hole(k, function () { if (jetzt !== k) return; Object.keys(bilder).forEach(function (x) { bilder[x].classList.toggle('da', x === k); }); });
    }
    $$('input[name=hunger]').forEach(function (i) { i.addEventListener('change', decke); });
    addEventListener('load', function () { setTimeout(function () { hole('mittel'); hole('gross'); }, 800); });

})();
