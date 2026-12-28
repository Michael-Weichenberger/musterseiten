/* Blauweite, Musterseite von MW Webdesign.
   Das Reisepaar bleibt stehen, beim Scrollen wechseln der Ort dahinter und die Kleidung. */
(function () {
    'use strict';
    var root = document.documentElement;
    var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]ruhig=1/.test(location.search);
    root.classList.add('js');
    if (ruhig) root.classList.add('ruhig');

    function $(s, el) { return (el || document).querySelector(s); }
    function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
    function klemme(x, a, b) { return x < a ? a : x > b ? b : x; }
    function weich(t) { return t * t * (3 - 2 * t); }

    // ---------- Muster-Hinweis, Demo-Verweise, Formular ----------
    var hinweis = $('#muster-hinweis');
    function blinke() { if (!hinweis) return; hinweis.classList.remove('blinkt'); void hinweis.offsetWidth; hinweis.classList.add('blinkt'); }
    $$('[data-demo]').forEach(function (a) { a.addEventListener('click', blinke); });
    var form = $('#anfrage'), ok = $('#anfrage-ok');
    if (form) form.addEventListener('submit', function (e) { e.preventDefault(); ok.hidden = false; blinke(); });

    // ---------- Kopfleiste: nach dem Auftakt mit Fläche ----------
    var kopf = $('#kopf');

    // ---------- Reiseentwurf: Tage werden beim Erreichen hell ----------
    var tage = $$('#tage li');

    // ---------- Reise: das Paar bleibt stehen, Ort und Kleidung wechseln ----------
    var flug = $('#flug'), szene = $('#szene');
    var ORTE = [{ name: 'Augsburg', b: 48.37, l: 10.90 }, { name: 'Phang Nga', b: 8.27, l: 98.52 }, { name: 'Baa-Atoll', b: 5.10, l: 73.00 }, { name: 'La Digue', b: -4.36, l: 55.83 }];
    var ziele = $$('.ziel'), knoepfe = $$('#ziel-wahl button'), bilder = $$('.ort-bild'), paare = $$('.paar'), letzterText = '';
    function km(a, b) {
        var G = Math.PI / 180, d = Math.sin(a.b * G) * Math.sin(b.b * G) + Math.cos(a.b * G) * Math.cos(b.b * G) * Math.cos((b.l - a.l) * G);
        return Math.round(6371 * Math.acos(klemme(d, -1, 1)) / 10) * 10;
    }
    function zahl(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

    function reise() {
        var h = window.innerHeight, aktiv = 0, fort = 1;
        // ein Ziel beginnt, sobald seine Karte von unten ins Bild kommt, und ist da, wenn sie die Mitte erreicht
        ziele.forEach(function (z, i) { var r = z.getBoundingClientRect(); if (r.top < h) { aktiv = i + 1; fort = klemme((h - r.top) / (h * 0.5), 0, 1); } });
        var t = ruhig ? 1 : weich(fort);
        bilder.forEach(function (b, i) {
            var o = i < aktiv ? 1 : i === aktiv ? t : 0; if (i === 0) o = 1;
            b.style.opacity = o; b.style.transform = ruhig ? '' : 'scale(' + (1.12 - 0.12 * (i === aktiv ? t : 1)).toFixed(3) + ')';
        });
        paare.forEach(function (p, i) {
            var o = i === aktiv ? t : i === aktiv - 1 ? 1 - t : 0; if (aktiv === 0) o = i === 0 ? 1 : 0;
            p.style.opacity = o; p.style.transform = 'translateX(-50%)' + (ruhig ? '' : ' translateY(' + ((i === aktiv ? 1 - t : 0) * 4).toFixed(2) + '%) scale(' + (i === aktiv ? 0.96 + 0.04 * t : 1).toFixed(3) + ')');
        });
        var da = fort > 0.5 ? aktiv : Math.max(0, aktiv - 1);
        szene.setAttribute('data-ort', String(da));
        knoepfe.forEach(function (k, i) { k.setAttribute('aria-pressed', String(i + 1 === da)); });
        var text = da < 1 ? 'Augsburg · 48,4° N' : 'Augsburg – ' + ORTE[da].name + ' · ' + zahl(km(ORTE[0], ORTE[da])) + ' km Luftlinie';
        if (flug && text !== letzterText) { flug.textContent = text; letzterText = text; }
    }

    function beimScrollen() {
        if (kopf) kopf.classList.toggle('flaeche', window.scrollY > window.innerHeight * 0.6);
        var h = window.innerHeight;
        tage.forEach(function (li) { if (ruhig || li.getBoundingClientRect().top < h * 0.82) li.classList.add('da'); });
        if (szene) reise();
    }

    knoepfe.forEach(function (k) {
        k.addEventListener('click', function () {
            var z = document.getElementById(k.getAttribute('data-ziel'));
            if (!z) return;
            var y = z.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.35;
            window.scrollTo({ top: y, behavior: ruhig ? 'auto' : 'smooth' });
        });
    });
    window.reise = function () { return { ort: szene.getAttribute('data-ort'), text: flug.textContent }; };

    window.addEventListener('scroll', beimScrollen, { passive: true });
    window.addEventListener('resize', beimScrollen);
    beimScrollen();
})();
