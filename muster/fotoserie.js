/* Fotoserie, Baustein für die Musterseiten von MW Webdesign.
   Zeichnet deckungsgleiche Fotos überblendet auf ein Canvas (wie object-fit: cover) und rechnet
   Bildpunkte in Bühnenpunkte um, damit Schilder auf dem Foto sitzen bleiben.
   Fotoserie.starte(canvas, { namen: ['bilder/a', …], klein: 1000, b: 2000, h: 1125, neu: fn }) */
(function () {
    'use strict';
    function klemme(x, a, b) { return x < a ? a : x > b ? b : x; }
    window.Fotoserie = {
        starte: function (canvas, o) {
            var ctx = canvas.getContext && canvas.getContext('2d');
            if (!ctx) return null;
            var bilder = [], lage = { x: 0, y: 0, s: 1 }, B = 0, H = 0, dpr = 1;
            function lade(i) {
                if (i < 0 || i >= o.namen.length) return null;
                if (!bilder[i]) {
                    var img = new Image();
                    img.onload = function () { img.fertig = true; if (o.neu) o.neu(); };
                    img.decoding = 'async';
                    // kleine Fassung, wenn sie für die gezeichnete Breite reicht
                    var bedarf = Math.max(canvas.clientWidth, canvas.clientHeight * o.b / o.h) * Math.min(2, window.devicePixelRatio || 1);
                    img.src = o.namen[i] + (o.klein && bedarf < o.klein * 1.35 ? '-' + o.klein : '') + (o.endung || '.webp');
                    bilder[i] = img;
                }
                return bilder[i];
            }
            function passe(fx, fy, zoom) {
                var b = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(2, window.devicePixelRatio || 1);
                if (b !== B || h !== H || d !== dpr || !canvas.width) { B = b; H = h; dpr = d; canvas.width = Math.max(1, Math.round(b * d)); canvas.height = Math.max(1, Math.round(h * d)); }
                var s = Math.max(b / o.b, h / o.h) * (zoom || 1);
                lage = { s: s, x: klemme(b / 2 - fx * o.b * s, b - o.b * s, 0), y: klemme(h / 2 - fy * o.h * s, h - o.h * s, 0) };
            }
            // Freie Lage: Bildpunkt (fx, anker) liegt auf Bühnenpunkt (x, anker); was übersteht, füllt ein gespiegeltes Stück Bildrand
            function passeFrei(a) {
                passe(0.5, 0.5, 1);
                lage = { s: a.s, x: a.x - a.fx * o.b * a.s, y: a.y === undefined ? (H - o.h * a.s) * (a.anker === undefined ? 1 : a.anker) : a.y - a.fy * o.h * a.s };
            }
            function male(img, frei) {
                var x = lage.x, y = lage.y, w = o.b * lage.s, h = o.h * lage.s;
                if (frei) {
                    // seitlich ein gespiegeltes Stück Wand, darüber dieselbe Reihe noch einmal auf dem Kopf
                    var iw = img.naturalWidth, ih = img.naturalHeight, r = x + w, q = iw * 0.12;
                    var reihe = function () {
                        if (x > 0) { ctx.save(); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0, q, ih, -x - 1, y, x + 1, h); ctx.restore(); }
                        if (r < B) { ctx.save(); ctx.scale(-1, 1); ctx.drawImage(img, iw - q, 0, q, ih, -B, y, B - r + 1, h); ctx.restore(); }
                        ctx.drawImage(img, x, y, w, h);
                    };
                    if (y > 0) { ctx.save(); ctx.translate(0, 2 * y); ctx.scale(1, -1); reihe(); ctx.restore(); }
                    reihe();
                    return;
                }
                ctx.drawImage(img, x, y, w, h);
            }
            return {
                lade: lade,
                /* schichten: [[index, deckkraft], …] von unten nach oben */
                zeichne: function (schichten, a) {
                    a = a || {};
                    if (a.s) passeFrei(a); else passe(a.fx === undefined ? 0.5 : a.fx, a.fy === undefined ? 0.5 : a.fy, a.zoom);
                    if (!B || !H) return false;
                    var alle = true, erste = true;
                    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                    schichten.forEach(function (n) {
                        if (n[1] <= 0.002) return;
                        var img = lade(n[0]);
                        if (!img || !img.fertig) { alle = false; return; }
                        ctx.globalAlpha = erste ? 1 : klemme(n[1], 0, 1); erste = false;
                        male(img, a.s);
                    });
                    ctx.globalAlpha = 1;
                    return alle;
                },
                projiziere: function (p) { return [lage.x + p[0] * o.b * lage.s, lage.y + p[1] * o.h * lage.s]; },
                lage: function () { return lage; },
                ctx: ctx
            };
        }
    };
})();
