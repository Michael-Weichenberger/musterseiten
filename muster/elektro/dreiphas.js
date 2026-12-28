/* Dreiphas, Musterseite von MW Webdesign.
   Die Seite ist ein Stromlaufplan: Jeder Abschnitt hängt an einer Leitung, jeder Stromkreis hat einen Schalter.
   Schalten oder Vorbeiscrollen macht im Haus das Licht an: Über dem Foto bei Stromausfall liegt je Stromkreis ein Lichtbild.
   Dazu das Streiflicht: ein Lichtkegel über dem Zählerschrank, der der Maus, dem Finger oder dem Scrollen folgt. */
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
    var form = $('#anfrage-form'), ok = $('#anfrage-ok');
    if (form) form.addEventListener('submit', function (e) { e.preventDefault(); var leer = $$('[required]', form).filter(function (f) { return !f.value.trim(); }); if (leer.length) { ok.hidden = true; leer[0].focus(); return; } ok.hidden = false; blinke(); });

    // ---------- Stromkreise ----------
    // kw: Anschlusswert als Beispiel. sicht: wohin die Kamera schaut, wenn der Abschnitt an der Reihe ist.
    var KREISE = [
        { kw: 0.6, sicht: { fx: 0.57, fy: 0.71, zoom: 1.6 } },
        { kw: 7.4, sicht: { fx: 0.25, fy: 0.72, zoom: 1.6 } },
        { kw: 2.9, sicht: { fx: 0.25, fy: 0.46, zoom: 1.6 } },
        { kw: 11.0, sicht: { fx: 0.8, fy: 0.69, zoom: 1.45 } },
        { kw: 0, sicht: { fx: 0.45, fy: 0.24, zoom: 1.2 } },
        { kw: 0.3, sicht: { fx: 0.56, fy: 0.43, zoom: 1.6 } }
    ];
    var GANZ = { fx: 0.5, fy: 0.55, zoom: 1 };
    // Wo die Schilder im Foto sitzen, und die Fläche der Solarmodule
    var ANKER = [[0.59, 0.68], [0.22, 0.72], [0.22, 0.44], [0.736, 0.7], [0.43, 0.22], [0.56, 0.42]];
    var DACH = [[0.1, 0.309], [0.212, 0.179], [0.73, 0.127], [0.727, 0.283]];
    var NAMEN = ['aus', 'q1', 'f1', 'f2', 'f3', 'f5'], LICHT = [0, 1, 2, 3, 5];
    var SPEICHER = 4.6;
    var an = [true, false, false, false, false, true], auto = [true, false, false, false, false, true];
    function wirkt(i) { return an[i] && an[0]; }

    var buehneEl = $('#buehne'), sichtEl = $('#sicht'), canvas = $('#haus'), kopfEl = $('#kopf');
    var haus = (window.Fotoserie && canvas) ? window.Fotoserie.starte(canvas, { namen: NAMEN.map(function (n) { return 'bilder/haus-' + n; }), klein: 1000, b: 2000, h: 1131, neu: function () { fordere(); } }) : null;
    if (!haus) root.classList.add('ohne-bild');

    var abschnitte = $$('.kreis'), schalter = $$('[data-kreis]'), schilder = $$('#schilder span');
    var zKw = $('#zaehler-kw'), zFuss = $('#zaehler-fuss'), strom = $('#leitung-strom'), mainEl = $('#plan');

    var ziel = { kreise: [0, 0, 0, 0, 0, 0], kw: 0.9, sicht: GANZ };
    var ist = { kreise: [0, 0, 0, 0, 0, 0], kw: 0.9, fx: GANZ.fx, fy: GANZ.fy, zoom: GANZ.zoom, welle: 3 };
    var aktiv = -1, sichtbar = true, laeuft = false, zuletzt = 0, erstesBild = true, kwText = '';

    function zahl(x) { return x.toFixed(1).replace('.', ','); }
    function aktualisiere() {
        var i, summe = 0;
        for (i = 0; i < 6; i++) { ziel.kreise[i] = wirkt(i) ? 1 : 0; if (wirkt(i)) summe += KREISE[i].kw; }
        ziel.kw = summe;
        if (!haus && zKw) zKw.textContent = zahl(summe);
        schalter.forEach(function (b) {
            var k = +b.getAttribute('data-kreis');
            b.setAttribute('aria-pressed', an[k] ? 'true' : 'false');
            b.classList.toggle('tot', an[k] && !wirkt(k));
            var st = $('.stand', b);
            if (st) st.textContent = an[k] ? 'EIN' : 'AUS';
        });
        abschnitte.forEach(function (el, k) { el.classList.toggle('an', wirkt(k)); });
        schilder.forEach(function (el, k) { el.classList.toggle('an', wirkt(k)); });
        if (zFuss) {
            zFuss.textContent = !an[0] ? 'Hauptschalter aus, das Haus ist ohne Spannung'
                : wirkt(4) ? 'Beispielwert, davon ' + zahl(Math.min(SPEICHER, summe)) + ' kW aus dem Speicher'
                : 'Beispielwert, alles aus dem Netz';
        }
        fordere();
    }
    function schalte(k, wert) {
        if (an[k] === wert) return;
        an[k] = wert; auto[k] = true;
        if ((k === 4 || k === 0) && wirkt(4)) ist.welle = ruhig ? 3 : -0.25;
        aktualisiere();
    }
    schalter.forEach(function (b) {
        b.addEventListener('click', function () { var k = +b.getAttribute('data-kreis'); schalte(k, !an[k]); });
    });

    // ---------- Scrollen: welcher Stromkreis ist an der Reihe, wie weit führt die Leitung Strom ----------
    function messen() {
        var h = window.innerHeight, sr = buehneEl.getBoundingClientRect(), kopfH = kopfEl ? kopfEl.offsetHeight : 0;
        var steht = sr.top <= kopfH + 2, linie = sr.bottom + (h - sr.bottom) * 0.42, neu = -1, geaendert = false;
        if (steht) abschnitte.forEach(function (el, i) {
            var r = el.getBoundingClientRect();
            if (r.top > linie) return;
            if (r.bottom > linie) neu = i;
            if (!auto[i]) { auto[i] = true; if (!an[i]) { an[i] = true; geaendert = true; if (i === 4) ist.welle = ruhig ? 3 : -0.25; } }
        });
        ziel.sicht = neu < 0 ? GANZ : KREISE[neu].sicht;
        if (neu !== aktiv) {
            aktiv = neu;
            abschnitte.forEach(function (el, j) { el.classList.toggle('aktiv', j === aktiv); });
            schilder.forEach(function (el, j) { el.classList.toggle('aktiv', j === aktiv); });
        }
        if (strom && mainEl) {
            var mr = mainEl.getBoundingClientRect();
            strom.style.height = klemme(h * 0.62 - mr.top, 0, mr.height).toFixed(0) + 'px';
        }
        if (geaendert) aktualisiere();
    }

    function beschrifte() {
        var b = sichtEl.clientWidth, h = sichtEl.clientHeight;
        schilder.forEach(function (el, k) {
            var q = haus.projiziere(ANKER[k]);
            if (q[0] < 4 || q[0] > b - 4 || q[1] < 4 || q[1] > h - 4) { el.style.opacity = '0'; return; }
            var x = klemme(q[0] - el.offsetWidth / 2, 4, b - el.offsetWidth - 4), y = klemme(q[1] - el.offsetHeight / 2, 4, h - el.offsetHeight - 4);
            el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
            el.style.opacity = (aktiv < 0 || k === aktiv) ? '1' : '0.55';
        });
    }

    function module() {
        var a = ist.kreise[4], c = haus.ctx, e = DACH.map(haus.projiziere), l = e[0][0], w = e[2][0] - l;
        if (a < 0.01) return;
        c.save();
        c.beginPath(); e.forEach(function (p, i) { c[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); c.closePath(); c.clip();
        c.globalCompositeOperation = 'screen';
        var g = c.createLinearGradient(0, e[2][1], 0, e[0][1]);
        g.addColorStop(0, 'rgba(120,175,255,' + (0.34 * a) + ')'); g.addColorStop(1, 'rgba(60,110,220,' + (0.12 * a) + ')');
        c.fillStyle = g; c.fillRect(l, e[2][1], w, e[0][1] - e[2][1]);
        if (ist.welle < 1.4) {
            var x = l + ist.welle * w, d = w * 0.13, v = c.createLinearGradient(x - d, 0, x + d, w * 0.05);
            v.addColorStop(0, 'rgba(255,214,120,0)'); v.addColorStop(0.5, 'rgba(255,224,150,.7)'); v.addColorStop(1, 'rgba(255,214,120,0)');
            c.fillStyle = v; c.fillRect(l, e[2][1], w, e[0][1] - e[2][1]);
        }
        c.restore();
    }

    function naeher(a, b, k) { return Math.abs(b - a) < 0.0015 ? b : a + (b - a) * k; }
    function bild(t) {
        laeuft = false;
        if (!haus || !sichtbar) return;
        var dt = Math.min(250, zuletzt ? t - zuletzt : 16); zuletzt = t;
        var sofort = ruhig || erstesBild; erstesBild = false;
        var kl = sofort ? 1 : 1 - Math.exp(-dt / 170), kk = sofort ? 1 : 1 - Math.exp(-dt / 420), offen = false, i, s = ziel.sicht;
        for (i = 0; i < 6; i++) {
            ist.kreise[i] = naeher(ist.kreise[i], ziel.kreise[i], kl);
            if (ist.kreise[i] !== ziel.kreise[i]) offen = true;
        }
        ist.kw = Math.abs(ziel.kw - ist.kw) < 0.04 ? ziel.kw : ist.kw + (ziel.kw - ist.kw) * kl;
        if (ist.kw !== ziel.kw) offen = true;
        var txt = zahl(ist.kw);
        if (txt !== kwText && zKw) { kwText = txt; zKw.textContent = txt; }
        ['fx', 'fy', 'zoom'].forEach(function (n) { ist[n] = naeher(ist[n], s[n], kk); if (ist[n] !== s[n]) offen = true; });
        // Beim Einschalten der Photovoltaik läuft ein Lichtschein über die Module
        if (ist.welle < 3) { ist.welle += dt / 1100; if (ist.welle > 1.4) ist.welle = 3; else offen = true; }
        haus.zeichne([[0, 1]].concat(LICHT.map(function (k, n) { return [n + 1, ist.kreise[k]]; })), ist);
        module();
        beschrifte();
        if (offen) fordere(); else zuletzt = 0;
    }
    function fordere() { if (!laeuft && haus) { laeuft = true; window.requestAnimationFrame(bild); } }
    function beiScroll() { messen(); fordere(); }

    if (haus) {
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (e) { sichtbar = e[0].isIntersecting; if (sichtbar) fordere(); }).observe(buehneEl);
        }
        if ('ResizeObserver' in window) new ResizeObserver(function () { messen(); fordere(); }).observe(buehneEl);
        document.addEventListener('visibilitychange', function () { if (!document.hidden) fordere(); });
    }

    // ---------- Streiflicht: ein Lichtkegel wandert über den Zählerschrank ----------
    // Die Lage steht in den CSS-Variablen --sx und --sy; die Maus, ein Tipp, die Liste oder das Scrollen geben das Ziel vor.
    var streif = $('#streif'), sMarken = $$('.punkt'), sWahl = $$('.punkt-wahl');
    var PUNKTE = [[0.385, 0.44], [0.4, 0.57], [0.42, 0.7]];
    var sZiel = { x: 0.42, y: 0.3 }, sIst = { x: 0.42, y: 0.3 }, sLaeuft = false, sZuletzt = 0, sMaus = false, sFest = null, sNah = -2;
    function sSetze() {
        streif.style.setProperty('--sx', (sIst.x * 100).toFixed(2) + '%');
        streif.style.setProperty('--sy', (sIst.y * 100).toFixed(2) + '%');
        var nah = -1, best = 0.075;
        PUNKTE.forEach(function (p, i) { var d = Math.abs(p[1] - sIst.y) + Math.abs(p[0] - sIst.x) * 0.4; if (d < best) { best = d; nah = i; } });
        if (nah === sNah) return;
        sNah = nah;
        sMarken.forEach(function (el, i) { el.classList.toggle('an', i === nah); });
        sWahl.forEach(function (el, i) { el.classList.toggle('an', i === nah); el.setAttribute('aria-pressed', i === nah ? 'true' : 'false'); });
    }
    function sBild(t) {
        sLaeuft = false;
        var dt = Math.min(250, sZuletzt ? t - sZuletzt : 16), k = 1 - Math.exp(-dt / 140); sZuletzt = t;
        sIst.x = naeher(sIst.x, sZiel.x, k); sIst.y = naeher(sIst.y, sZiel.y, k);
        sSetze();
        if (sIst.x !== sZiel.x || sIst.y !== sZiel.y) sFordere(); else sZuletzt = 0;
    }
    function sFordere() { if (!sLaeuft) { sLaeuft = true; window.requestAnimationFrame(sBild); } }
    function sNach(x, y) { sZiel.x = klemme(x, 0.05, 0.95); sZiel.y = klemme(y, 0.05, 0.95); sFordere(); }
    function sVonZeiger(e) { var r = streif.getBoundingClientRect(); sNach((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); }
    function sScroll() {
        if (sFest !== null && Math.abs(window.scrollY - sFest) > 90) sFest = null;
        if (sMaus || sFest !== null) return;
        if (window.innerWidth <= 760) {
            // Am Handy bleibt das Bild oben stehen; der Punkt, der gerade darunter durchläuft, bekommt das Licht
            var linie = streif.getBoundingClientRect().bottom + 150, dran = -1;
            sWahl.forEach(function (b, i) { if (b.getBoundingClientRect().top < linie) dran = i; });
            if (dran < 0) sNach(0.45, 0.17); else sNach(PUNKTE[dran][0], PUNKTE[dran][1]);
            return;
        }
        // Beim Scrollen läuft das Licht von den Leitungen oben bis zu den Klemmen unten
        var r = streif.getBoundingClientRect(), f = klemme((window.innerHeight * 0.56 - r.top) / r.height, 0, 1);
        sNach(0.44 - 0.03 * Math.abs(f - 0.5) * 2, 0.16 + f * 0.62);
    }
    if (streif && !ruhig) {
        streif.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { sMaus = true; sFest = null; sVonZeiger(e); } });
        streif.addEventListener('pointerleave', function () { sMaus = false; sScroll(); });
        streif.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') { sFest = window.scrollY; sVonZeiger(e); } });
        sWahl.forEach(function (b, i) {
            function zeige() { sFest = window.scrollY; sNach(PUNKTE[i][0], PUNKTE[i][1]); }
            b.addEventListener('click', zeige);
            b.addEventListener('focus', zeige);
            b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') zeige(); });
        });
        window.addEventListener('scroll', sScroll, { passive: true });
        window.addEventListener('resize', sScroll, { passive: true });
        sScroll();
    }

    window.addEventListener('scroll', beiScroll, { passive: true });
    window.addEventListener('resize', beiScroll, { passive: true });
    window.addEventListener('load', beiScroll);
    aktualisiere();
    beiScroll();
})();
