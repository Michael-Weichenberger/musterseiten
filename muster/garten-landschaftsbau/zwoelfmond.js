/* Zwölfmond, Musterseite von MW Webdesign.
   Scrollen führt durch das Gartenjahr: Zwölf Fotos von derselben Stelle
   blenden ineinander über, das Monatsband läuft darunter durch. Monatsknöpfe springen direkt. */
(function () {
    'use strict';
    var root = document.documentElement;
    var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]ruhig=1/.test(location.search);
    root.classList.add('js');
    if (ruhig) root.classList.add('ruhig');

    function $(s, el) { return (el || document).querySelector(s); }
    function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
    function klemme(x, a, b) { return x < a ? a : x > b ? b : x; }
    function weich(x) { return x * x * (3 - 2 * x); }

    // ---------- Muster-Hinweis, Formular, Rückruf ----------
    var hinweis = $('#muster-hinweis');
    function blinke() { if (!hinweis || ruhig) return; hinweis.classList.remove('blinkt'); void hinweis.offsetWidth; hinweis.classList.add('blinkt'); }
    $$('[data-demo]').forEach(function (a) { a.addEventListener('click', blinke); });
    var form = $('#formular'), formOk = $('#formular-ok');
    if (form) form.addEventListener('submit', function (e) { e.preventDefault(); formOk.hidden = false; blinke(); });
    var rr = $('#rueckruf'), rrOk = $('#rueckruf-ok');
    if (rr) rr.addEventListener('click', function () { rrOk.hidden = false; blinke(); });
    var monatWahl = $('#f-monat'), monatSelbst = false;
    if (monatWahl) monatWahl.addEventListener('change', function () { monatSelbst = true; });

    // ---------- Bühne, Band, Monatswahl ----------
    var jahr = $('#jahr'), feld = $('#jahr-feld'), buehne = $('#buehne'), canvas = $('#garten'), spur = $('#band-spur');
    var blaetter = $$('.blatt'), knoepfe = $$('#monate button'), schilderEl = $('#schilder');
    var namen = []; for (var n = 1; n <= 12; n++) namen.push('bilder/jahr-' + (n < 10 ? '0' : '') + n);
    var garten = window.Fotoserie && canvas ? window.Fotoserie.starte(canvas, { namen: namen, klein: 1000, b: 2000, h: 1131, neu: fordere }) : null;
    if (!garten) root.classList.add('ohne-bild');
    // Auf schmalen Geräten ist nur ein Ausschnitt zu sehen: Er wandert dorthin, wo im Monat gearbeitet wird
    var FOKUS = [0.5, 0.7, 0.66, 0.52, 0.76, 0.34, 0.8, 0.5, 0.5, 0.3, 0.3, 0.42];

    // Schilder: Text und Bildpunkt stehen im Monatsblatt (data-schild="Text|x,y;…", Anteile des Fotos)
    var schilder = blaetter.map(function (b) {
        return (b.getAttribute('data-schild') || '').split(';').filter(Boolean).map(function (s) {
            var t = s.split('|'), p = t[1].split(',').map(Number), el = document.createElement('p');
            el.className = 'schild'; el.textContent = t[0]; schilderEl.appendChild(el);
            return { el: el, p: p };
        });
    });

    var ziel = { pos: 0 }, ist = { pos: 0 };
    var aktiv = -1, sichtbar = true, laeuft = false, zuletzt = 0, schmal = false, schritt = 0;

    function gesamt() { return Math.max(1, jahr.offsetHeight - feld.offsetHeight); }
    // Jeder Monat bleibt eine Weile stehen, dazwischen läuft das Band weiter
    function verweile(p) { var i = Math.floor(p), f = p - i; return i + weich(klemme((f - 0.22) / 0.56, 0, 1)); }

    function messen() {
        schmal = window.innerWidth <= 760;
        var y = klemme(-jahr.getBoundingClientRect().top, 0, gesamt());
        ziel.pos = klemme(verweile(klemme(y / gesamt() * 12 - 0.5, 0, 11)), 0, 11);
        if (blaetter.length > 1) schritt = blaetter[1].getBoundingClientRect().left - blaetter[0].getBoundingClientRect().left;
    }

    function setzeAktiv(m) {
        if (m === aktiv) return;
        aktiv = m;
        blaetter.forEach(function (b, j) { b.classList.toggle('aktiv', j === m); });
        knoepfe.forEach(function (b, j) { if (j === m) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
        if (monatWahl && !monatSelbst) monatWahl.selectedIndex = m;
        root.setAttribute('data-monat', String(m));
    }

    function zuMonat(i) {
        var top = jahr.getBoundingClientRect().top + window.pageYOffset + (i + 0.5) / 12 * gesamt();
        window.scrollTo({ top: Math.round(top), behavior: ruhig ? 'auto' : 'smooth' });
    }
    knoepfe.forEach(function (b, i) {
        b.addEventListener('click', function () { zuMonat(i); });
        b.addEventListener('keydown', function (e) {
            var n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -1;
            if (n < 0 || n > 11) return;
            e.preventDefault(); knoepfe[n].focus(); zuMonat(n);
        });
    });

    function beschrifte() {
        if (!garten) return;
        schilder.forEach(function (liste, i) {
            var a = klemme(1 - Math.abs(ist.pos - i) * 2.6, 0, 1);
            liste.forEach(function (s) {
                var q = a > 0.01 ? garten.projiziere(s.p) : null;
                if (!q) { s.el.style.opacity = '0'; return; }
                var x = klemme(q[0], 12, buehne.clientWidth - s.el.offsetWidth - 8);
                s.el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + q[1].toFixed(1) + 'px)';
                s.el.style.opacity = a.toFixed(2);
            });
        });
    }

    function naeher(a, b, k) { return Math.abs(b - a) < 0.0008 ? b : a + (b - a) * k; }
    function bild(t) {
        laeuft = false;
        var dt = Math.min(250, zuletzt ? t - zuletzt : 16); zuletzt = t;
        var k = ruhig ? 1 : 1 - Math.exp(-dt / 160);
        ist.pos = naeher(ist.pos, ziel.pos, k);
        var offen = ist.pos !== ziel.pos;

        spur.style.transform = 'translate3d(' + (-ist.pos * schritt).toFixed(1) + 'px,0,0)';
        setzeAktiv(Math.round(ist.pos));

        if (garten && sichtbar) {
            var i = Math.floor(klemme(ist.pos, 0, 11)), j = Math.min(11, i + 1), f = ist.pos - i;
            garten.zeichne([[i, 1], [j, f]], { fx: schmal ? FOKUS[i] + (FOKUS[j] - FOKUS[i]) * f : 0.5, fy: schmal ? 0.56 : 0.72 });
            garten.lade(j); garten.lade(j + 1);
            beschrifte();
        }
        if (offen) fordere(); else zuletzt = 0;
    }
    function fordere() { if (!laeuft) { laeuft = true; window.requestAnimationFrame(bild); } }
    function beiScroll() { messen(); fordere(); }

    if (garten && 'IntersectionObserver' in window) {
        new IntersectionObserver(function (e) { sichtbar = e[0].isIntersecting; if (sichtbar) fordere(); }, { rootMargin: '300px' }).observe(buehne);
    }
    if ('ResizeObserver' in window) new ResizeObserver(function () { messen(); fordere(); }).observe(feld);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) fordere(); });

    window.addEventListener('scroll', beiScroll, { passive: true });
    window.addEventListener('resize', beiScroll, { passive: true });
    window.addEventListener('load', beiScroll);
    beiScroll();
})();
