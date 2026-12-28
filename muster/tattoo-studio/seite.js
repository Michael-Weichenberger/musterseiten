/* Musterseite Tattoo-Studio. Ohne Bibliothek, ohne Verbindung nach außen. */
(function () {
    'use strict';
    var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
    var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches || /ruhig=1/.test(location.search);
    var knopf = $('#menue-knopf'), menue = $('#menue');
    knopf.addEventListener('click', function () { knopf.setAttribute('aria-expanded', String(menue.classList.toggle('offen'))); });
    menue.addEventListener('click', function () { menue.classList.remove('offen'); knopf.setAttribute('aria-expanded', 'false'); });
    var anfrage = $('#anfrage-form');
    anfrage.addEventListener('submit', function (e) { e.preventDefault(); if (!anfrage.reportValidity()) return; var ok = $('#anfrage-ok'); ok.hidden = false; ok.focus(); });

    var tisch = $('#tisch'), arm = $('#arm'), mo = $('#motiv'), haut = mo.firstElementChild, gr = $('#groesse'), dr = $('#drehung');
    var M = { farn: ['Farn', 943, 361, 0.16], pfingstrose: ['Pfingstrose', 732, 583, 0.24], schwalbe: ['Schwalbe', 792, 612, 0.19] }, art = 'farn', ort = { x: 0.60, y: 0.485 };
    /* Lage des Fotos im Fenster, damit die Zeichnung auf dem Arm bleibt. Das Bild ist etwa 33 cm hoch. */
    function foto() { var r = arm.getBoundingClientRect(), t = tisch.getBoundingClientRect(), s = Math.max(r.width / 2200, r.height / 1236), p = getComputedStyle(arm).objectPosition.split(' ').map(parseFloat); return { x: r.left - t.left + (r.width - 2200 * s) * p[0] / 100, y: r.top - t.top + (r.height - 1236 * s) * p[1] / 100, b: 2200 * s, h: 1236 * s }; }
    function zeige() {
        var f = foto(), m = M[art], cm = +gr.value, b = cm * f.h / 33, h = b * m[2] / m[1], x = f.x + ort.x * f.b, y = f.y + ort.y * f.h;
        haut.style.width = b + 'px'; haut.style.height = h + 'px'; mo.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + dr.value + 'deg) translate(-50%,-50%)';
        var std = Math.max(1, Math.round(cm * m[3] * 2) / 2), t = cm.toLocaleString('de-DE') + ' cm';
        $('#o-groesse').textContent = t; $('#o-drehung').textContent = dr.value + '°'; $('#preis').textContent = 'ungefähr ' + std.toLocaleString('de-DE') + (std === 1 ? ' Stunde' : ' Stunden') + ', ab ' + (60 + std * 110) + ' €'; $('#wahl').textContent = 'Deine Zeichnung: ' + m[0] + ', ' + t;
    }
    function nimm(k) { art = k; haut.style.setProperty('--m', 'url(/muster/tattoo-studio/bilder/motiv-' + k + '.png)'); $$('#auswahl button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.m === k)); }); zeige(); }
    $$('#auswahl button').forEach(function (b) { b.addEventListener('click', function () { var k = b.dataset.m; gr.value = { farn: 11, pfingstrose: 8, schwalbe: 8.5 }[k]; nimm(k); }); });
    $$('input[name=stand]').forEach(function (r) { r.addEventListener('change', function () { tisch.dataset.stand = r.value; }); });
    gr.addEventListener('input', zeige); dr.addEventListener('input', zeige);
    var griff = null;
    mo.addEventListener('pointerdown', function (e) { griff = { x: e.clientX, y: e.clientY, ox: ort.x, oy: ort.y }; mo.setPointerCapture(e.pointerId); });
    function setze(x, y) { var f = foto(), a = arm.getBoundingClientRect(), t = tisch.getBoundingClientRect(); ort.x = Math.max((a.left - t.left + 24 - f.x) / f.b, Math.min((a.right - t.left - 24 - f.x) / f.b, x)); ort.y = Math.max((90 - f.y) / f.h, Math.min((a.bottom - t.top - 24 - f.y) / f.h, y)); zeige(); }
    mo.addEventListener('pointermove', function (e) { if (!griff) return; var f = foto(); setze(griff.ox + (e.clientX - griff.x) / f.b, griff.oy + (e.clientY - griff.y) / f.h); });
    ['pointerup', 'pointercancel'].forEach(function (n) { mo.addEventListener(n, function () { griff = null; }); });
    mo.addEventListener('keydown', function (e) { var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); setze(ort.x + d[0] * 0.01, ort.y + d[1] * 0.015); });
    mo.addEventListener('dragstart', function (e) { e.preventDefault(); });
    if (innerWidth <= 760) ort.x = 0.52;
    addEventListener('resize', zeige); if (arm.complete) nimm('farn'); else arm.addEventListener('load', function () { nimm('farn'); });

})();
