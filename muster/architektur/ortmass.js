// Ortmaß, Musterseite von MW Webdesign: Fahrt vom Modell zum Platz und ein Baum, der mit dem Regler wächst.
(function () {
    'use strict';
    var $ = function (s) { return document.querySelector(s); };
    var alle = function (s) { return [].slice.call(document.querySelectorAll(s)); };
    var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var klemme = function (x) { return Math.max(0, Math.min(1, x)); };
    var weich = function (a, b, p) { var t = klemme((p - a) / (b - a)); return t * t * (3 - 2 * t); };
    var komma = function (z, n) { return z.toFixed(n).replace('.', ','); };

    /* Fahrt: Um den Baum des einen Bildes öffnet sich ein Kreis, darin liegt das nächste Bild. */
    var fahrt = $('.fahrt'), bild = $('#bild'), ring = $('.ring'), texte = alle('.text');
    var lagen = alle('.lage').map(function (el) { return { el: el, img: el.querySelector('img'), x: +el.dataset.x, y: +el.dataset.y }; });
    var namen = ['Modell', 'Baustelle', 'Platz'], WECHSEL = [[.2, .42], [.6, .82]];
    var b = 0, h = 0, breitAn = function () { return b > 900; };

    // Bild füllt die Fläche, der Baum bleibt beim Vergrößern an seiner Stelle.
    function lege(l, mass) {
        var breit = b > 900, k = Math.max(b / 2400, h / 1357) * (breit && l === lagen[0] ? 1.22 : 1), w = 2400 * k, hh = 1357 * k;
        var links = Math.max(b - w, Math.min(0, b * .5 - l.x * w)), oben = Math.max(h - hh, Math.min(0, h * (breit ? .38 : .5) - l.y * hh));
        l.sx = links + l.x * w; l.sy = oben + l.y * hh;
        l.img.style.width = w + 'px'; l.img.style.height = hh + 'px';
        l.img.style.transform = 'translate(' + (l.sx - l.x * w * mass) + 'px,' + (l.sy - l.y * hh * mass) + 'px) scale(' + mass + ')';
    }
    function zeichne() {
        var r = fahrt.getBoundingClientRect(), p = klemme((64 - r.top) / (r.height - innerHeight));
        var a = weich(WECHSEL[0][0], WECHSEL[0][1], p), c = weich(WECHSEL[1][0], WECHSEL[1][1], p);
        lege(lagen[0], 1 + .9 * weich(0, WECHSEL[0][1], p));
        lege(lagen[1], 1.35 - .35 * a + .55 * weich(WECHSEL[0][1], WECHSEL[1][1], p));
        lege(lagen[2], 1.3 - .3 * weich(WECHSEL[1][0], 1, p));
        var offen = [a, c], rand = null;
        offen.forEach(function (t, i) {
            var m = lagen[i], weit = Math.hypot(Math.max(m.sx, b - m.sx), Math.max(m.sy, h - m.sy)), rad = t * t * weit;
            lagen[i + 1].el.style.clipPath = t >= 1 ? 'none' : 'circle(' + rad + 'px at ' + m.sx + 'px ' + m.sy + 'px)';
            if (t > 0 && t < 1) rand = [m.sx, m.sy, rad];
        });
        // Vor der ersten Öffnung markiert ein kleiner Kreis den Baum im Modell.
        if (!rand && p < WECHSEL[0][0] + .01) rand = [lagen[0].sx, lagen[0].sy, (breitAn() ? h * .088 : h * .068) * (1 - weich(.17, .21, p))];
        ring.style.opacity = rand ? 1 : 0;
        if (rand) { ring.style.width = ring.style.height = 2 * rand[2] + 'px'; ring.style.transform = 'translate(' + (rand[0] - rand[2]) + 'px,' + (rand[1] - rand[2]) + 'px)'; }
        var nr = p < .31 ? 0 : p < .71 ? 1 : 2;
        texte.forEach(function (t, i) { t.classList.toggle('an', i === nr); });
        // Maßstab läuft mit: 500, 20, 1
        var zahl = Math.exp(Math.log(500) + a * Math.log(20 / 500) + c * Math.log(1 / 20));
        $('#zahl').textContent = '1:' + Math.max(1, Math.round(zahl));
        $('#blatt').textContent = namen[nr];
        var m = zahl * .04; $('#laenge').textContent = m >= 1 ? Math.round(m) + ' m' : Math.max(4, Math.round(m * 100)) + ' cm';
    }
    if (!ruhig) {
        document.documentElement.classList.add('lauf');
        var wartet = false;
        var bitte = function () { if (!wartet) { wartet = true; requestAnimationFrame(function () { wartet = false; zeichne(); }); } };
        var messe = function () { b = bild.clientWidth; h = bild.clientHeight; bitte(); };
        addEventListener('scroll', bitte, { passive: true });
        if (window.ResizeObserver) new ResizeObserver(messe).observe(bild); else addEventListener('resize', messe);
        b = bild.clientWidth; h = bild.clientHeight; zeichne();
    }

    /* Schnitt: 1 Meter = 24 Einheiten, Boden bei y = 462 */
    var svg = $('#schnitt'), regler = $('#jahre'), M = 24, BODEN = 462, BAUM = 660;
    var zufall = function (n) { var s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
    function haus() {
        var t = '<path class="s-linie" d="M-2000 462H3200M80 462V210H350V462M68 210H362"/>';
        for (var g = 0; g < 3; g++) for (var f = 0; f < 4; f++) {
            var x = 106 + f * 62, y = 232 + g * 80;
            t += g === 2 && f === 2 ? '<path class="s-linie" d="M' + x + ' 462V' + (y - 2) + 'h34V462"/>' : '<path class="s-fein" d="M' + x + ' ' + y + 'h34v' + (g === 2 ? 36 : 46) + 'h-34zM' + (x + 17) + ' ' + y + 'v' + (g === 2 ? 36 : 46) + '"/>';
        }
        for (var i = -60; i < 120; i++) t += '<path class="s-fein" d="M' + (i * 20 + 10) + ' 462l-9 12"/>';
        // Bank, Person, Höhenmaß
        t += '<path class="s-linie" d="M742 451h46M748 451v11M782 451v11M786 451l5-13"/>';
        t += '<circle class="s-fuell" cx="840" cy="424.500" r="4.500"/><path class="s-fuell" d="M834 431h12l1.500 15h-3l-1 16h-2.500l-1-14-1 14h-2.500l-1-16h-3z"/>';
        t += '<path class="s-fein" d="M1090 462V102"/>';
        for (var h2 = 5; h2 <= 15; h2 += 5) t += '<path class="s-linie" d="M1084 ' + (BODEN - h2 * M) + 'h12"/><text class="s-mass" x="1106" y="' + (BODEN - h2 * M + 5) + '">' + h2 + ' m</text>';
        return t;
    }
    function baum(hoehe, krone) {
        var stamm = Math.max(hoehe * .2, 1.6) * M, hk = hoehe * M - stamm, wege = {}, blaetter = '', nr = 0;
        // Krone als Ei: Äste laufen auf Zielpunkte in dieser Form zu
        var mitte = BODEN - stamm - hk * .5;
        function ast(x, y, w, l, n) {
            nr++;
            var x2 = x + Math.sin(w) * l, y2 = y - Math.cos(w) * l;
            var nx = (x2 - BAUM) / (krone * M / 2), ny = (y2 - mitte) / (hk / 2), d = Math.hypot(nx, ny), rand = .86 + zufall(nr + 700) * .14;
            if (d > rand) { x2 = BAUM + (x2 - BAUM) / d * rand; y2 = mitte + (y2 - mitte) / d * rand; }
            var dick = Math.max(.6, n * n * .1 * (hoehe / 12)).toFixed(1);
            (wege[dick] = wege[dick] || []).push('M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'L' + x2.toFixed(1) + ' ' + y2.toFixed(1));
            if (n <= 4) blaetter += '<circle class="s-blatt" cx="' + (x2 + (zufall(nr) - .5) * hoehe * 1.6).toFixed(1) + '" cy="' + (y2 + (zufall(nr + 5e3) - .5) * hoehe * 1.6).toFixed(1) + '" r="' + ((2 + zufall(nr + 9e3) * 3.4) * Math.sqrt(hoehe / 8)).toFixed(1) + '"/>';
            if (n > 1) {
                var s = .32 + zufall(nr + 100) * .3, k = .72 + zufall(nr + 200) * .14;
                ast(x2, y2, w - s, l * k, n - 1);
                ast(x2, y2, w + s, l * k, n - 1);
            }
        }
        // Leittrieb bis fast zur Spitze, davon gehen Äste nach beiden Seiten ab
        var fuss = BODEN - stamm, spitze = fuss - hk * .8;
        for (var e = 0; e < 9; e++) {
            var q = e / 8, seite = e % 2 ? 1 : -1, neig = seite * (1.25 - q * .75 + (zufall(e + 40) - .5) * .2);
            ast(BAUM, fuss + (spitze - fuss) * q, neig, krone * M * (.2 - q * .09), 6);
        }
        ast(BAUM, spitze, 0, hk * .08, 5);
        (wege[(hoehe * .2).toFixed(1)] = []).push('M' + BAUM + ' ' + fuss.toFixed(1) + 'V' + spitze.toFixed(1));
        var sb = krone * M, t = '<ellipse class="s-schatten" cx="' + BAUM + '" cy="465" rx="' + (sb / 2).toFixed(1) + '" ry="7"/>';
        t += '<path class="s-ast" stroke-width="' + (hoehe * .42).toFixed(1) + '" d="M' + BAUM + ' 462V' + (BODEN - stamm).toFixed(1) + '"/>';
        Object.keys(wege).forEach(function (d) { t += '<path class="s-ast" stroke-width="' + d + '" d="' + wege[d].join('') + '"/>'; });
        return t + blaetter;
    }
    if (innerWidth < 700) svg.setAttribute('viewBox', '330 30 850 450');
    svg.innerHTML = haus() + '<g id="baum"></g>';
    var gruppe = $('#baum');
    function wachse() {
        var j = +regler.value, hoehe = 4 + 13.5 * (1 - Math.exp(-j / 24)), krone = 1.6 + 10.4 * (1 - Math.exp(-j / 26));
        gruppe.innerHTML = baum(hoehe, krone);
        $('#jahr-zahl').textContent = j;
        $('#hoehe').textContent = komma(hoehe, 1) + ' m';
        $('#krone').textContent = komma(krone, 1) + ' m';
        $('#schatten').textContent = Math.round(Math.PI * krone * krone / 4) + ' m²';
    }
    wachse();
    var eigen = false;
    regler.addEventListener('input', function () { eigen = true; wachse(); });
    // Einmal von selbst wachsen, sobald die Zeichnung zu sehen ist. Wer den Regler anfasst, übernimmt.
    if (!ruhig && window.IntersectionObserver) {
        var sicht = new IntersectionObserver(function (e) {
            if (!e[0].isIntersecting) return;
            sicht.disconnect();
            var start = performance.now(), letzt = -1;
            (function lauf(t) {
                if (eigen) return;
                var q = klemme((t - start) / 3600), j = Math.round(32 * (1 - Math.pow(1 - q, 2)));
                if (j !== letzt) { letzt = j; regler.value = j; wachse(); }
                if (q < 1) requestAnimationFrame(lauf);
            })(start);
        }, { threshold: .45 });
        sicht.observe(svg);
    }

    var form = $('#anfrage');
    form.addEventListener('submit', function (e) { e.preventDefault(); $('#anfrage-ok').hidden = false; });
})();
