/* Musterseite Gebäudereinigung. Ohne Bibliothek, ohne Verbindung nach außen. */
(function () {
    'use strict';
    var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
    var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches || /ruhig=1/.test(location.search);
    var knopf = $('#menue-knopf'), menue = $('#menue');
    knopf.addEventListener('click', function () { knopf.setAttribute('aria-expanded', String(menue.classList.toggle('offen'))); });
    menue.addEventListener('click', function () { menue.classList.remove('offen'); knopf.setAttribute('aria-expanded', 'false'); });
    var anfrage = $('#anfrage-form');
    anfrage.addEventListener('submit', function (e) { e.preventDefault(); if (!anfrage.reportValidity()) return; var ok = $('#anfrage-ok'); ok.hidden = false; ok.focus(); });

    /* Scheibe: eingeseiftes Bild auf einer Zeichenfläche, der Abzieher nimmt es weg */
    var sch = $('#scheibe'), cv = $('#seife'), cx = cv.getContext('2d'), ab = $('#abzieher'), bild = new Image(), weg = {}, zuletzt = null, winkel = 0, fertig = false, glas = [], B, H, L;
    bild.src = innerWidth <= 760 ? 'bilder/seife-klein.webp' : 'bilder/seife.webp';
    function einseifen() {
        var r = sch.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.5); B = r.width; H = r.height; cv.width = B * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
        var s = Math.max(B / bild.width, H / bild.height), w = bild.width * s, h = bild.height * s, p = getComputedStyle(sch.querySelector('img')).objectPosition.split(' ').map(parseFloat);
        var ox = (B - w) * p[0] / 100, oy = (H - h) * p[1] / 100; cx.drawImage(bild, ox, oy, w, h);
        glas = [[0.078, 0.481], [0.503, 0.928]].map(function (g) { return [ox + g[0] * w, oy + 0.155 * h, (g[1] - g[0]) * w, 0.68 * h]; });
        L = H * (B < 600 ? 0.34 : 0.4); ab.style.setProperty('--l', L + 'px'); weg = {}; zuletzt = null; fertig = false; sch.classList.remove('sauber');
        $('#scheibe-text').textContent = 'Ziehen Sie den Abzieher über die Scheibe'; $('#scheibe-knopf').textContent = 'Für mich abziehen';
    }
    function kante(x, y, w) { var c = Math.cos(w + Math.PI / 2) * L / 2, s = Math.sin(w + Math.PI / 2) * L / 2; return [[x - c, y - s], [x + c, y + s]]; }
    function zieh(x, y) {
        ab.classList.add('da');
        if (zuletzt) {
            var dx = x - zuletzt.x, dy = y - zuletzt.y, n = Math.hypot(dx, dy); if (n < 3) return;
            var ziel = Math.atan2(dy, dx), diff = Math.atan2(Math.sin(ziel - winkel), Math.cos(ziel - winkel)); winkel += diff * Math.min(1, n / 40);
            var a = zuletzt.k, b = kante(x, y, winkel);
            cx.globalCompositeOperation = 'destination-out'; cx.beginPath(); cx.moveTo(a[0][0], a[0][1]); cx.lineTo(a[1][0], a[1][1]); cx.lineTo(b[1][0], b[1][1]); cx.lineTo(b[0][0], b[0][1]); cx.closePath(); cx.fill(); cx.lineWidth = 2; cx.stroke();
            cx.globalCompositeOperation = 'source-over'; cx.save(); cx.beginPath(); glas.forEach(function (g) { cx.rect(g[0], g[1], g[2], g[3]); }); cx.clip(); cx.strokeStyle = 'rgba(255,255,255,.5)'; cx.lineWidth = 3; cx.lineCap = 'round';
            [0, 1].forEach(function (i) { cx.beginPath(); cx.moveTo(a[i][0], a[i][1]); cx.lineTo(b[i][0], b[i][1]); cx.stroke(); }); cx.restore();
            for (var t = 0; t <= 1; t += 0.12) { var px = b[0][0] + (b[1][0] - b[0][0]) * t, py = b[0][1] + (b[1][1] - b[0][1]) * t; if (px > 0 && py > 0 && px < B && py < H) weg[Math.floor(px / B * 24) + '_' + Math.floor(py / H * 12)] = 1; }
            zuletzt = { x: x, y: y, k: b };
            if (!fertig && Object.keys(weg).length > 215) { fertig = true; sch.classList.add('sauber'); $('#scheibe-text').textContent = 'Sauber. So übergeben wir jedes Fenster'; $('#scheibe-knopf').textContent = 'Neu einseifen'; }
        } else zuletzt = { x: x, y: y, k: kante(x, y, winkel) };
        ab.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + (winkel + Math.PI) + 'rad)';
    }
    var fahrt = 0;
    function bahn(punkte, dauer) { cancelAnimationFrame(fahrt); zuletzt = null; winkel = Math.atan2(punkte[1][1] - punkte[0][1], punkte[1][0] - punkte[0][0]); var t0 = 0; fahrt = requestAnimationFrame(function lauf(t) { t0 = t0 || t; var x = Math.min(1, (t - t0) / dauer), i = Math.min(punkte.length - 2, Math.floor(x * (punkte.length - 1))), f = x * (punkte.length - 1) - i, a = punkte[i], b = punkte[i + 1]; zieh((a[0] + (b[0] - a[0]) * f) * B, (a[1] + (b[1] - a[1]) * f) * H); if (x < 1) fahrt = requestAnimationFrame(lauf); else { zuletzt = null; ab.classList.remove('da'); } }); }
    function hier(e) { cancelAnimationFrame(fahrt); var r = sch.getBoundingClientRect(); zieh(e.clientX - r.left, e.clientY - r.top); }
    sch.addEventListener('pointermove', hier); sch.addEventListener('pointerdown', function (e) { zuletzt = null; hier(e); });
    ['pointerleave', 'pointerup', 'pointercancel'].forEach(function (n) { sch.addEventListener(n, function () { zuletzt = null; ab.classList.remove('da'); }); });
    $('#scheibe-knopf').addEventListener('click', function () { if (fertig) { cancelAnimationFrame(fahrt); einseifen(); return; } if (ruhig) { fertig = true; sch.classList.add('sauber'); $('#scheibe-text').textContent = 'Sauber. So übergeben wir jedes Fenster'; this.textContent = 'Neu einseifen'; return; } bahn([[-0.05, 0.18], [1.05, 0.18], [1.05, 0.5], [-0.05, 0.5], [-0.05, 0.82], [1.05, 0.82]], 3400); });
    bild.onload = function () { einseifen(); if (!ruhig) setTimeout(function () { bahn([[-0.05, 0.34], [0.2, 0.3], [0.46, 0.36]], 1500); }, 500); };
    var breite = innerWidth; addEventListener('resize', function () { if (innerWidth !== breite) { breite = innerWidth; einseifen(); } });

    var O = {
        buero: ['Büro, 14 Arbeitsplätze', 'Mo, Mi, Fr ab 18 Uhr', [['Schreibtische und Ablagen feucht wischen', 'jedes Mal'], ['Böden saugen, Hartböden wischen', 'jedes Mal'], ['Teeküche, Spülmaschine ausräumen', 'jedes Mal'], ['WC, Waschbecken und Spiegel', 'jedes Mal'], ['Heizkörper, Fensterbänke, Türrahmen', 'monatlich'], ['Fenster innen und außen mit Rahmen', 'vierteljährlich']]],
        praxis: ['Praxis, 5 Behandlungsräume', 'Mo bis Fr ab 19 Uhr', [['Behandlungsliegen und Griffe desinfizieren', 'jedes Mal'], ['Böden wischen nach Hygieneplan', 'jedes Mal'], ['Wartezimmer mit Stühlen und Spielecke', 'jedes Mal'], ['WC für Patienten und Personal', 'jedes Mal'], ['Schränke außen, Lampen, Türen', 'monatlich'], ['Nachweis mit Datum und Unterschrift', 'jedes Mal']]],
        treppe: ['Wohnhaus, 12 Parteien', 'Donnerstag vormittags', [['Stufen und Podeste fegen und wischen', 'wöchentlich'], ['Geländer, Lichtschalter, Briefkästen', 'wöchentlich'], ['Aufzugskabine und Spiegel', 'wöchentlich'], ['Kellergang', 'vierteljährlich'], ['Fenster im Treppenhaus', 'halbjährlich'], ['Eintrag im Aushang', 'jedes Mal']]],
        bau: ['Umbau, 180 m²', 'zwei Tage vor der Übergabe', [['Grober Schmutz und Verpackung raus', 'einmalig'], ['Staub auf allen Flächen, auch oben', 'einmalig'], ['Folien und Kleber von Fenstern lösen', 'einmalig'], ['Farbspritzer auf Böden und Fliesen', 'einmalig'], ['Sanitär zum ersten Mal putzen', 'einmalig'], ['Rundgang mit Ihnen', 'zum Schluss']]] };
    $$('#objekte button').forEach(function (b) { b.addEventListener('click', function () {
        $$('#objekte button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); var o = O[b.dataset.o]; $('#z-titel').textContent = o[0]; $('#z-tage').textContent = o[1]; var k = $('#z-zeilen'); k.textContent = '';
        o[2].forEach(function (z, i) { var tr = k.insertRow(); [i + 1, z[0], z[1]].forEach(function (t) { tr.insertCell().textContent = t; }); }); }); });

    var T = [['Blau', 'Schreibtische, Schränke, Türen und Fensterbänke.', '#2f7fc4', 4], ['Grün', 'Teeküche, Kühlschrank und alles, worauf Essen steht.', '#2b9a5b', 18.3], ['Gelb', 'Waschbecken, Armaturen, Fliesen und Spiegel.', '#f2bd1d', 31.7], ['Rot', 'WC und Urinal. Diese Tücher kommen nie in einen anderen Raum.', '#cf3a34', 44.8]], tb = $('.tuch-bild'), ti = tb.querySelector('img');
    var tk = T.map(function (t, i) { var b = document.createElement('button'); b.type = 'button'; b.className = 'tuch'; b.setAttribute('aria-label', t[0] + ' zeigen'); b.setAttribute('aria-pressed', String(!i)); b.style.setProperty('--f', t[2]); tb.appendChild(b); b.addEventListener('click', function () { tk.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); $('#t-titel').textContent = t[0]; $('#t-text').textContent = t[1]; }); return b; });
    function tuecher() { var r = tb.getBoundingClientRect(), s = Math.max(r.width / 1800, r.height / 1011), p = parseFloat(getComputedStyle(ti).objectPosition) / 100, x0 = (r.width - 1800 * s) * p; tk.forEach(function (b, i) { b.style.left = x0 + T[i][3] / 100 * 1800 * s + 'px'; b.style.width = 0.135 * 1800 * s + 'px'; }); }
    tuecher(); addEventListener('resize', tuecher);

})();
