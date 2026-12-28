/* Firstwerk, Musterseite von MW Webdesign.
   Scrollen baut das Dach Schicht für Schicht auf, jede Schicht ist ein Foto von derselben Stelle.
   Die Farbwahl deckt es neu ein. */
(function () {
    'use strict';
    var root = document.documentElement;
    var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]ruhig=1/.test(location.search);
    root.classList.add('js');
    if (ruhig) root.classList.add('ruhig');

    function $(s, el) { return (el || document).querySelector(s); }
    function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
    function klemme(x, a, b) { return x < a ? a : x > b ? b : x; }

    // ---------- Muster-Hinweis, Demo-Verweise, Formular ----------
    var hinweis = $('#muster-hinweis');
    function blinke() { if (!hinweis) return; hinweis.classList.remove('blinkt'); void hinweis.offsetWidth; hinweis.classList.add('blinkt'); }
    $$('[data-demo]').forEach(function (a) { a.addEventListener('click', blinke); });
    var form = $('#anfrage'), ok = $('#anfrage-ok');
    if (form) form.addEventListener('submit', function (e) { e.preventDefault(); ok.hidden = false; blinke(); });

    // ---------- Einsatzprotokoll: Zeilen werden beim Erreichen hell ----------
    var zeilen = $$('#protokoll li');
    function protokoll() {
        var h = window.innerHeight;
        zeilen.forEach(function (li) { if (ruhig || li.getBoundingClientRect().top < h * 0.78) li.classList.add('da'); });
    }

    // ---------- Das Dach ----------
    var buehneEl = $('#buehne'), canvas = $('#dach');
    var SERIE = ['bilder/dach-1', 'bilder/dach-2', 'bilder/dach-3', 'bilder/dach-4', 'bilder/dach-5', 'bilder/dach-fertig', 'bilder/dach-anthrazit', 'bilder/dach-braun', 'bilder/dach-grau'];
    var dach = (window.Fotoserie && canvas) ? window.Fotoserie.starte(canvas, { namen: SERIE, klein: 900, b: 1600, h: 1600, neu: fordere }) : null;
    var kapitel = $$('.schicht'), wahl = $$('#wahl button');
    if (!dach) root.classList.add('ohne-bild');

    var FARBEN = {
        rot: { foto: 5, haelt: 'rund 80 Jahre', gewicht: '45 kg je m²', preis: 'ab 95 € je m², verlegt' },
        anthrazit: { foto: 6, haelt: 'rund 80 Jahre', gewicht: '45 kg je m²', preis: 'ab 105 € je m², verlegt' },
        braun: { foto: 7, haelt: 'rund 50 Jahre', gewicht: '42 kg je m²', preis: 'ab 75 € je m², verlegt' },
        grau: { foto: 8, haelt: 'rund 80 Jahre', gewicht: '47 kg je m²', preis: 'ab 110 € je m², verlegt' }
    };
    // bau[k]: wie weit Schicht k liegt; nah: Blick auf Kamin und Dachfenster bei den Anschlüssen
    var ziel = { bau: [1, 1, 1, 1, 1, 0], fertig: 1 }, ist = { bau: [1, 1, 1, 1, 1, 0], fertig: 1 };
    var farbe = { alt: 5, neu: 5, f: 1 };
    var aktiv = -1, sichtbar = true, laeuft = false, zuletzt = 0;
    var schmal = false;

    function messen() {
        if (!dach) return;
        var h = window.innerHeight, i;
        schmal = window.innerWidth <= 900;
        var aLinie = schmal ? 0.74 : 0.5, bAb = schmal ? 0.98 : 0.82, bSpanne = schmal ? 0.32 : 0.45;
        var r0 = kapitel[0].getBoundingClientRect();
        var fertig = klemme((r0.top - h * (schmal ? 0.82 : 0.55)) / (h * (schmal ? 0.22 : 0.35)), 0, 1);
        var bau = [1], neu = -1;
        for (i = 0; i < kapitel.length; i++) {
            var r = kapitel[i].getBoundingClientRect();
            if (i > 0) bau[i] = klemme((h * bAb - r.top) / (h * bSpanne), 0, 1);
            if (r.top <= h * aLinie && r.bottom > h * aLinie) neu = i;
        }
        if (fertig < 1 && neu < 0 && r0.top > h * aLinie) neu = fertig < 0.5 ? 0 : -1;
        if (neu < 0 && fertig === 0) neu = kapitel.length - 1;
        for (i = 0; i < 5; i++) ziel.bau[i] = Math.max(fertig, bau[i]);
        ziel.bau[5] = fertig > 0 ? 0 : bau[5];
        ziel.fertig = fertig;
        if (neu !== aktiv) {
            aktiv = neu;
            kapitel.forEach(function (el, j) { el.classList.toggle('aktiv', j === aktiv); });
            wahl.forEach(function (b, j) { b.classList.toggle('aktiv', j === aktiv); if (j === aktiv) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
        }
    }

    // Maße sitzen auf Punkten des Fotos
    var masse = [
        { el: $('#mass-first'), p: [0.6, 0.275] },
        { el: $('#mass-neigung'), p: [0.83, 0.42] },
        { el: $('#mass-traufe'), p: [0.735, 0.7] }
    ];
    function beschrifte() {
        masse.forEach(function (m) {
            if (!m.el) return;
            var q = dach.projiziere(m.p);
            var frei = m.el.offsetParent ? m.el.offsetParent.clientWidth - m.el.offsetWidth - 62 : 9999;
            m.el.style.transform = 'translate(' + Math.min(q[0] + 10, frei).toFixed(1) + 'px,' + q[1].toFixed(1) + 'px) translate(0,-50%)';
            m.el.style.opacity = klemme(ist.fertig * 2 - 1, 0, 1).toFixed(2);
        });
    }

    function naeher(a, b, k) { return Math.abs(b - a) < 0.0012 ? b : a + (b - a) * k; }
    function bild(t) {
        laeuft = false;
        if (!dach || !sichtbar) return;
        var dt = Math.min(250, zuletzt ? t - zuletzt : 16); zuletzt = t;
        var k = ruhig ? 1 : 1 - Math.exp(-dt / 150), offen = false, i;
        for (i = 0; i < 6; i++) { ist.bau[i] = naeher(ist.bau[i], ziel.bau[i], k); if (ist.bau[i] !== ziel.bau[i]) offen = true; }
        ist.fertig = naeher(ist.fertig, ziel.fertig, k); if (ist.fertig !== ziel.fertig) offen = true;
        if (farbe.f < 1) { farbe.f = ruhig ? 1 : Math.min(1, farbe.f + dt / 450); offen = true; }
        var b = ist.bau, schichten = [], rot = farbe.neu === 5 && farbe.alt === 5;
        if (b[4] < 1) {
            for (i = 0; i < 4; i++) if (i === 0 || b[i] > 0) schichten.push([i, i ? b[i] : 1]);
            if (rot) schichten.push([4, klemme(b[4] * 2, 0, 1)]);
        }
        var voll = rot ? klemme(b[4] * 2 - 1, 0, 1) : b[4];
        if (farbe.f < 1) schichten.push([farbe.alt, voll]);
        schichten.push([farbe.neu, voll * farbe.f]);
        // Solange ein Foto noch lädt, bleibt das vorige stehen
        var n = b[5] * b[5] * (3 - 2 * b[5]);
        dach.zeichne(schichten, { fx: 0.5 + 0.06 * n, fy: (schmal ? 0.46 : 0.5) - 0.12 * n, zoom: 1 + 0.6 * n });
        if (ziel.fertig < 1) [0, 1, 2, 3, 4].forEach(dach.lade);
        beschrifte();
        if (offen) fordere(); else zuletzt = 0;
    }
    function fordere() { if (!laeuft) { laeuft = true; window.requestAnimationFrame(bild); } }
    // Kopfleiste: oben durchsichtig auf dem Foto, danach Papier
    var kopf = $('#kopf');
    function kopfleiste() { if (kopf) kopf.classList.toggle('fest', window.pageYOffset > 24); }
    function beiScroll() { kopfleiste(); messen(); protokoll(); fordere(); }

    if (dach) {
        wahl.forEach(function (b) {
            b.addEventListener('click', function () {
                var el = document.getElementById(b.getAttribute('data-ziel'));
                if (!el) return;
                var oben = el.getBoundingClientRect().top + window.pageYOffset - window.innerHeight * (schmal ? 0.5 : 0.2);
                window.scrollTo({ top: oben, behavior: ruhig ? 'auto' : 'smooth' });
            });
        });

        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (e) { sichtbar = e[0].isIntersecting; if (sichtbar) fordere(); }).observe(buehneEl);
        }
        if ('ResizeObserver' in window) new ResizeObserver(function () { messen(); fordere(); }).observe(buehneEl);
        document.addEventListener('visibilitychange', function () { if (!document.hidden) fordere(); });
    }

    // Eindeckung wählen
    var knoepfe = $$('.farbe');
    knoepfe.forEach(function (b) {
        b.addEventListener('click', function () {
            var f = FARBEN[b.getAttribute('data-farbe')];
            if (!f) return;
            knoepfe.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
            farbe = { alt: farbe.neu, neu: f.foto, f: 0 };
            $('#f-haelt').textContent = f.haelt; $('#f-gewicht').textContent = f.gewicht; $('#f-preis').textContent = f.preis;
            fordere();
        });
    });

    window.addEventListener('scroll', beiScroll, { passive: true });
    window.addEventListener('resize', beiScroll, { passive: true });
    window.addEventListener('load', beiScroll);
    beiScroll();
})();
