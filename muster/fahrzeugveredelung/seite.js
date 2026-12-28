/* Musterseite Fahrzeugveredelung. Ohne Bibliothek, ohne Verbindung nach außen. */
(function () {
    'use strict';
    var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
    var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches || /ruhig=1/.test(location.search);
    var knopf = $('#menue-knopf'), menue = $('#menue');
    knopf.addEventListener('click', function () { knopf.setAttribute('aria-expanded', String(menue.classList.toggle('offen'))); });
    menue.addEventListener('click', function () { menue.classList.remove('offen'); knopf.setAttribute('aria-expanded', 'false'); });
    var anfrage = $('#anfrage-form');
    anfrage.addEventListener('submit', function (e) { e.preventDefault(); if (!anfrage.reportValidity()) return; var ok = $('#anfrage-ok'); ok.hidden = false; ok.focus(); });

    /* Prüflampe: feine Kratzer leuchten nur, wenn sie quer zum Licht stehen. So entstehen die Kreise, die man von Autos in der Sonne kennt. */
    var feld = $('#lack'), foto = feld.querySelector('img'), cv = $('#licht'), cx = cv.getContext('2d'), kr = [], raster, GX = 72, GY = 40, matt, mx, maske, B, H, r0, licht = { x: 0, y: 0 }, ziel = { x: 0, y: 0 }, druck = false, letzter = null, lackZellen = 0, lauft = 0, vor = 0;
    var zufall = (function () { var s = 7; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
    function lage() { var s = Math.max(B / foto.naturalWidth, H / foto.naturalHeight), w = foto.naturalWidth * s, h = foto.naturalHeight * s, p = getComputedStyle(foto).objectPosition.split(' ').map(parseFloat); return [(B - w) * p[0] / 100, (H - h) * p[1] / 100, w, h]; }
    function richte() {
        var b = feld.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.5), l; B = b.width; H = b.height; cv.width = B * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); r0 = Math.max(150, Math.min(B, H * 1.6) * 0.3); l = lage();
        var k = document.createElement('canvas'), m = k.getContext('2d', { willReadFrequently: true }); k.width = 288; k.height = 160; m.drawImage(foto, l[0] * 288 / B, l[1] * 160 / H, l[2] * 288 / B, l[3] * 160 / H); var px = m.getImageData(0, 0, 288, 160).data;
        var istLack = function (x, y) { var i = ((y | 0) * 288 + (x | 0)) * 4, r = px[i], g = px[i + 1], u = px[i + 2]; return (g > 22 && g > r * 1.35 && g > u * 1.05) || (r > 120 && g > 130 && y > 40); };
        maske = document.createElement('canvas'); maske.width = 288; maske.height = 160; var q = maske.getContext('2d'), bd = q.createImageData(288, 160); for (var i = 0; i < 288 * 160; i++) bd.data[i * 4 + 3] = istLack(i % 288, i / 288) ? 255 : 0; q.putImageData(bd, 0, 0);
        matt = document.createElement('canvas'); matt.width = 288; matt.height = 160; mx = matt.getContext('2d'); mx.filter = 'blur(5px)'; mx.drawImage(maske, 0, 0); mx.filter = 'none'; mx.globalCompositeOperation = 'source-in'; mx.fillStyle = 'rgb(150,166,158)'; mx.fillRect(0, 0, 288, 160);
        raster = {}; lackZellen = 0; for (var gy = 0; gy < GY; gy++) for (var gx = 0; gx < GX; gx++) if (istLack((gx + 0.5) * 4, (gy + 0.5) * 4)) { raster[gx + '_' + gy] = 1; lackZellen++; }
        kr = []; var n = Math.min(9000, B * H / 95), v = 0; while (kr.length < n && v++ < n * 6) { var x = zufall() * B, y = zufall() * H; if (!raster[(x / B * GX | 0) + '_' + (y / H * GY | 0)] || !istLack(x / B * 288, y / H * 160)) continue; var a = zufall() * Math.PI, g = 5 + zufall() * 16 + (zufall() < 0.012 ? 70 : 0); kr.push([x, y, Math.cos(a), Math.sin(a), g, 0.35 + zufall() * 0.65]); }
        zeige();
    }
    function zeige() {
        cx.clearRect(0, 0, B, H); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 0.21; cx.drawImage(matt, 0, 0, B, H); cx.globalAlpha = 1;
        var x = licht.x, y = licht.y, s = cx.createRadialGradient(x, y, 0, x, y, r0 * 1.15); s.addColorStop(0, 'rgba(255,250,232,.62)'); s.addColorStop(0.07, 'rgba(255,248,226,.30)'); s.addColorStop(0.4, 'rgba(214,236,224,.10)'); s.addColorStop(1, 'rgba(214,236,224,0)');
        cx.globalCompositeOperation = 'screen'; cx.fillStyle = s; cx.fillRect(0, 0, B, H); cx.lineCap = 'round';
        var stufen = [[], [], [], []];
        for (var i = 0; i < kr.length; i++) { var k = kr[i], dx = k[0] - x, dy = k[1] - y, e = Math.hypot(dx, dy); if (e > r0 || e < 4) continue; if (!raster[(k[0] / B * GX | 0) + '_' + (k[1] / H * GY | 0)]) continue; var quer = Math.abs((dx * k[3] - dy * k[2]) / e), h = Math.pow(quer, 9) * (1 - e / r0) * k[5]; if (h > 0.05) stufen[Math.min(3, h * 5 | 0)].push(k); }
        stufen.forEach(function (st, j) { cx.strokeStyle = 'rgba(255,252,240,' + (0.16 + j * 0.24) + ')'; cx.lineWidth = 0.7 + j * 0.12; cx.beginPath(); st.forEach(function (k) { cx.moveTo(k[0] - k[2] * k[4] / 2, k[1] - k[3] * k[4] / 2); cx.lineTo(k[0] + k[2] * k[4] / 2, k[1] + k[3] * k[4] / 2); }); cx.stroke(); });
        cx.globalCompositeOperation = 'source-over';
    }
    function poliere(x, y) {
        var rr = r0 * 0.34, a = letzter || { x: x, y: y }, n = Math.max(1, Math.ceil(Math.hypot(x - a.x, y - a.y) / (rr * 0.4)));
        for (var i = 1; i <= n; i++) { var px = a.x + (x - a.x) * i / n, py = a.y + (y - a.y) * i / n; mx.globalCompositeOperation = 'destination-out'; var g = mx.createRadialGradient(px * 288 / B, py * 160 / H, 0, px * 288 / B, py * 160 / H, rr * 288 / B * 1.15); g.addColorStop(0.6, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); mx.fillStyle = g; mx.fillRect(0, 0, 288, 160);
            var x0 = Math.floor((px - rr) / B * GX), x1 = Math.ceil((px + rr) / B * GX), y0 = Math.floor((py - rr) / H * GY), y1 = Math.ceil((py + rr) / H * GY); for (var gy = y0; gy <= y1; gy++) for (var gx = x0; gx <= x1; gx++) if (Math.hypot((gx + 0.5) * B / GX - px, (gy + 0.5) * H / GY - py) < rr) delete raster[gx + '_' + gy]; }
        letzter = { x: x, y: y }; melde();
    }
    function melde() { var z = Math.round(100 - Object.keys(raster).length / lackZellen * 100); if (z > 97) z = 100; if (z === vor) return; vor = z; $('#stand').textContent = z + ' %'; if (z === 100) { raster = {}; mx.clearRect(0, 0, 288, 160); $('#stand-text').textContent = 'poliert. Jetzt spiegelt der Lack wieder.'; $('#polieren').textContent = 'Von vorn'; } }
    function fahre() { licht.x += (ziel.x - licht.x) * 0.25; licht.y += (ziel.y - licht.y) * 0.25; zeige(); lauft = Math.hypot(ziel.x - licht.x, ziel.y - licht.y) > 0.4 ? requestAnimationFrame(fahre) : 0; }
    function hin(x, y) { ziel.x = x; ziel.y = y; if (ruhig) { licht.x = x; licht.y = y; zeige(); } else if (!lauft) lauft = requestAnimationFrame(fahre); }
    var film = 0; function weg(p, dauer, putzen, ende) { cancelAnimationFrame(film); letzter = null; var t0 = 0; film = requestAnimationFrame(function s(t) { t0 = t0 || t; var x = Math.min(1, (t - t0) / dauer), i = Math.min(p.length - 2, x * (p.length - 1) | 0), f = x * (p.length - 1) - i, a = p[i], b = p[i + 1], px = (a[0] + (b[0] - a[0]) * f) * B, py = (a[1] + (b[1] - a[1]) * f) * H; hin(px, py); if (putzen) poliere(px, py); if (x < 1) film = requestAnimationFrame(s); else { letzter = null; if (ende) ende(); } }); }
    function ort(e) { var b = feld.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
    feld.addEventListener('pointermove', function (e) { cancelAnimationFrame(film); var o = ort(e); hin(o[0], o[1]); if (druck) poliere(o[0], o[1]); });
    feld.addEventListener('pointerdown', function (e) { cancelAnimationFrame(film); druck = true; letzter = null; var o = ort(e); hin(o[0], o[1]); poliere(o[0], o[1]); zeige(); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { addEventListener(n, function () { druck = false; letzter = null; }); });
    feld.addEventListener('dragstart', function (e) { e.preventDefault(); });
    function neu() { vor = -1; richte(); melde(); $('#stand-text').textContent = matchMedia('(pointer: coarse)').matches ? 'poliert. Streichen Sie seitlich über den Lack.' : 'poliert. Bewegen Sie das Licht, mit gedrückter Taste polieren Sie.'; $('#polieren').textContent = 'Ganz polieren'; }
    $('#polieren').addEventListener('click', function () { if (vor === 100) { neu(); return; } if (ruhig) { raster = {}; melde(); zeige(); return; } var p = []; for (var i = 0; i < 9; i++) { p.push([i % 2 ? 1 : 0, 0.02 + i * 0.12], [i % 2 ? 0 : 1, 0.02 + i * 0.12]); } weg(p, 5200, true); });
    function start() { B = feld.clientWidth; H = feld.clientHeight; licht = { x: B * 0.3, y: H * 0.42 }; ziel = { x: licht.x, y: licht.y }; neu(); if (!ruhig) weg([[0.05, 0.5], [0.3, 0.4], [0.62, 0.38], [0.32, 0.46]], 3600, false); }
    if (foto.complete && foto.naturalWidth) start(); else foto.addEventListener('load', start);
    var breite = innerWidth; addEventListener('resize', function () { if (innerWidth !== breite) { breite = innerWidth; neu(); } });

})();
