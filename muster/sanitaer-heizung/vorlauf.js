/* Vorlauf, Musterseite von MW Webdesign.
   Röntgenblick: Über dem fertigen Bad liegt deckungsgleich das Foto der offenen Wand, sichtbar nur in der Linse.
   Beim Scrollen wächst die Linse über die ganze Wand, danach wachsen die Fliesen von unten wieder zu und die Dusche läuft. */
(function () {
    'use strict';
    var root = document.documentElement;
    var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]ruhig=1/.test(location.search);
    root.classList.add('js');
    if (ruhig) root.classList.add('ruhig');
    function $(s) { return document.querySelector(s); }
    function klemme(x, a, b) { return x < a ? a : x > b ? b : x; }
    function weich(a, b, v) { var t = klemme((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
    function spiel(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }

    // ---------- Hinweis, Demo-Nummer, Formular ----------
    var hinweis = $('#muster-hinweis');
    function blinke() { hinweis.classList.remove('blinkt'); void hinweis.offsetWidth; hinweis.classList.add('blinkt'); }
    document.querySelectorAll('[data-demo]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); blinke(); }); });
    document.querySelectorAll('[data-was]').forEach(function (a) {
        a.addEventListener('click', function () { var r = document.querySelector('input[value="' + a.getAttribute('data-was') + '"]'); if (r) r.checked = true; });
    });
    $('#formular').addEventListener('submit', function (e) {
        e.preventDefault();
        var m = $('#meldung'); m.hidden = false;
        m.textContent = 'Das ist eine Musterseite, es wurde nichts gesendet. Auf Ihrer Seite käme die Anfrage „' + document.querySelector('input[name=was]:checked').value + '“ jetzt bei Ihnen an.';
        blinke();
    });

    // ---------- Röntgenblick ----------
    var wand = $('#wand'), feld = $('#wand-feld'), raum = $('#raum'), dahinter = $('#dahinter'), linse = $('#linse');
    var titel = $('#wand-titel'), zettel = $('#zettel'), fertig = $('#fertig'), schilder = $('#schilder'), dusche = $('#dusche');
    var hoch = window.matchMedia('(max-aspect-ratio:4/5)');
    // Von allein wandert die Linse zu den Stellen, an denen es etwas zu sehen gibt
    var WEG = { quer: [[0.235, 0.6], [0.45, 0.69], [0.69, 0.52], [0.88, 0.62], [0.66, 0.69]], hoch: [[0.36, 0.62], [0.56, 0.74], [0.76, 0.59], [0.76, 0.4]] };
    var B = 1, H = 1, p = 0, ist = { x: 0.235, y: 0.6, r: 0 }, maus = null, mausZeit = -1e9, laeuft = false, sichtbar = true, letzte = 0, start = performance.now();

    function messe() { B = raum.clientWidth; H = raum.clientHeight; }
    function lies() {
        var r = wand.getBoundingClientRect();
        p = klemme(-r.top / (r.height - window.innerHeight), 0, 1);
        var t = 1 - weich(0.05, 0.16, p);
        titel.style.opacity = t.toFixed(3); titel.style.visibility = t < 0.01 ? 'hidden' : 'visible';
        zettel.classList.toggle('da', p > 0.34 && p < 0.62);
        schilder.classList.toggle('da', p > 0.36 && p < 0.62);
        var offen = p > 0.82;
        fertig.classList.toggle('da', offen);
        dusche.classList.toggle('an', offen && dusche.readyState > 2);
        if (p > 0.3 && !ruhig) ladeDusche();
        if (offen && sichtbar && !ruhig) { if (dusche.paused && dusche.src) spiel(dusche); } else if (!dusche.paused) dusche.pause();
        feld.style.cursor = p > 0.3 ? 'auto' : '';
        fordere();
    }
    function ladeDusche() {
        var soll = dusche.getAttribute(hoch.matches ? 'data-hoch' : 'data-quer');
        if (dusche.getAttribute('src') === soll) return;
        dusche.src = soll; dusche.load();
    }
    dusche.addEventListener('playing', function () { if (p > 0.82) dusche.classList.add('an'); });

    function ziel(t) {
        if (maus && (t - mausZeit < 3500 || ruhig)) return maus;
        var w = hoch.matches ? WEG.hoch : WEG.quer;
        if (ruhig) return w[2];
        var s = Math.max(0, t - start) / 2600, i = Math.floor(s), f = weich(0.25, 1, s - i), a = w[i % w.length], b = w[(i + 1) % w.length];
        return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    }
    function bild(t) {
        laeuft = false;
        if (!sichtbar) return;
        var dt = klemme(t - letzte || 16, 0, 60); letzte = t;
        var z = ziel(t), k = ruhig ? 1 : 1 - Math.exp(-dt / 95);
        ist.x += (z[0] - ist.x) * k; ist.y += (z[1] - ist.y) * k;
        var grund = hoch.matches ? klemme(B * 0.19, 70, 130) : klemme(B * 0.085, 90, 150), gross = Math.hypot(B, H);
        ist.r += (grund - ist.r) * (ruhig ? 1 : 1 - Math.exp(-dt / 260));
        var auf = weich(0.07, 0.34, p), r = ist.r + (gross - ist.r) * auf * auf, x = ist.x * B, y = ist.y * H;
        var zu = weich(0.62, 0.82, p);
        if (zu > 0) dahinter.style.clipPath = 'inset(0 0 ' + (zu * 100).toFixed(2) + '% 0)';
        else dahinter.style.clipPath = 'circle(' + r.toFixed(1) + 'px at ' + x.toFixed(1) + 'px ' + y.toFixed(1) + 'px)';
        linse.style.opacity = zu > 0 || auf > 0.98 ? 0 : 1;
        linse.style.width = linse.style.height = (2 * r).toFixed(1) + 'px';
        linse.style.transform = 'translate(' + (x - r).toFixed(1) + 'px,' + (y - r).toFixed(1) + 'px)';
        if (!ruhig && p < 0.36) fordere();
    }
    function fordere() { if (!laeuft) { laeuft = true; requestAnimationFrame(bild); } }
    function zeige(e) {
        var r = raum.getBoundingClientRect();
        maus = [klemme((e.clientX - r.left) / r.width, 0, 1), klemme((e.clientY - r.top) / r.height, 0, 1)];
        mausZeit = performance.now(); fordere();
    }
    feld.addEventListener('pointermove', zeige); feld.addEventListener('pointerdown', zeige);
    new IntersectionObserver(function (e) { sichtbar = e[0].isIntersecting; lies(); }).observe(wand);

    // ---------- Film vom Löten ----------
    var loeten = $('#loeten'), filmKnopf = $('#film-knopf'), filmSteht = ruhig, filmDa = false;
    function film() {
        filmKnopf.textContent = filmSteht ? 'Film abspielen' : 'Film anhalten';
        filmKnopf.setAttribute('aria-pressed', filmSteht ? 'true' : 'false');
        if (filmDa && !filmSteht) spiel(loeten); else loeten.pause();
    }
    filmKnopf.addEventListener('click', function () { filmSteht = !filmSteht; film(); });
    new IntersectionObserver(function (e) { filmDa = e[0].isIntersecting; film(); }, { threshold: 0.2 }).observe(loeten);
    film();

    // ---------- Thermostat ----------
    var knopf = $('#drehknopf'), griff = $('#griff'), bogen = $('#bogen-an'), gradEl = $('#grad'), gradText = $('#grad-text'), kosten = $('#kosten'), warm = $('#stube-warm');
    var grad = 16, gezeigt = 16, angefasst = false, uhr = 0;
    function satz(g) {
        return g < 18 ? 'Unter 18 Grad wird es an kalten Außenwänden schnell feucht.'
            : g < 20 ? 'Gut zum Schlafen. Zum Sitzen holt man sich eine Decke.'
            : g < 22 ? 'So sitzt man im Winter gern im Wohnzimmer.'
            : 'Sehr warm. Meist reicht ein Grad weniger, und keiner merkt es.';
    }
    function male() {
        var t = (gezeigt - 16) / 8;
        griff.style.transform = 'rotate(' + (-135 + t * 270).toFixed(1) + 'deg)';
        bogen.style.strokeDasharray = (t * 100).toFixed(1) + ' 200';
        bogen.style.opacity = t < 0.004 ? 0 : 1;
        warm.style.opacity = weich(16.3, 21, gezeigt).toFixed(3);
        gradEl.textContent = Math.round(gezeigt) + '°';
        kosten.textContent = (Math.round(1480 * Math.pow(1.06, Math.round(gezeigt) - 20) / 10) * 10).toLocaleString('de-DE');
        gradText.textContent = satz(Math.round(gezeigt));
    }
    function setze(g) {
        grad = klemme(g, 16, 24);
        var n = Math.round(grad);
        knopf.setAttribute('aria-valuenow', n); knopf.setAttribute('aria-valuetext', n + ' Grad. ' + satz(n));
        if (!uhr) uhr = requestAnimationFrame(nach);
    }
    function nach() { uhr = 0; gezeigt += (grad - gezeigt) * (ruhig ? 1 : 0.14); if (Math.abs(grad - gezeigt) < 0.01) gezeigt = grad; male(); if (gezeigt !== grad) uhr = requestAnimationFrame(nach); }
    var zug = null;
    function winkel(e, el) { var r = el.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; }
    function dreh(a, b) { var d = a - b; return d > 180 ? d - 360 : d < -180 ? d + 360 : d; }
    knopf.addEventListener('pointerdown', function (e) {
        angefasst = true; knopf.setPointerCapture(e.pointerId);
        var r = knopf.getBoundingClientRect(), ab = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) / (r.width / 2);
        // Tippen auf den Bogen springt dorthin, am Knopf selbst wird gedreht
        if (ab > 0.64) setze(16 + klemme(dreh(winkel(e, knopf), -90) + 135, 0, 270) / 270 * 8);
        zug = { w: winkel(e, knopf), g: grad };
    });
    knopf.addEventListener('pointermove', function (e) {
        if (!zug) return;
        var w = winkel(e, knopf); zug.g = klemme(zug.g + dreh(w, zug.w) / 270 * 8, 16, 24); zug.w = w; setze(zug.g);
    });
    ['pointerup', 'pointercancel'].forEach(function (n) { knopf.addEventListener(n, function () { if (zug) { zug = null; setze(Math.round(grad)); } }); });
    knopf.addEventListener('keydown', function (e) {
        var d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
        if (e.key === 'Home') setze(16); else if (e.key === 'End') setze(24); else if (d) setze(Math.round(grad) + d); else return;
        angefasst = true; e.preventDefault();
    });
    male();
    new IntersectionObserver(function (e, o) {
        if (!e[0].isIntersecting) return;
        o.disconnect();
        if (!ruhig) setTimeout(function () { if (!angefasst) setze(21); }, 900); else setze(21);
    }, { threshold: 0.6 }).observe(knopf);

    // ---------- Vier Tage: Das Rohr wird mit dem Scrollen warm ----------
    var tage = $('#tage');
    function rohr() { var r = tage.getBoundingClientRect(); tage.style.setProperty('--t', ruhig ? 1 : klemme((window.innerHeight * 0.68 - r.top) / r.height, 0, 1).toFixed(3)); }

    // ---------- Haupthahn: 30 Liter in der Minute, bis jemand zudreht ----------
    var rad = $('#rad'), radBild = $('#rad img'), hahnKnopf = $('#hahn-knopf'), literEl = $('#liter'), literText = $('#liter-text'), wasser = $('#wasser'), hahn = $('#haupthahn');
    var liter = 0, stand = 0, zuGedreht = false, drehung = 0, drehZiel = 0, hahnDa = false, hahnZeit = 0, hahnLaeuft = false, griffRad = null, bewegt = 0, VOLL = 540;
    function beschrifte() {
        rad.setAttribute('aria-pressed', zuGedreht ? 'true' : 'false');
        rad.setAttribute('aria-label', zuGedreht ? 'Haupthahn aufdrehen' : 'Haupthahn zudrehen');
        hahnKnopf.textContent = zuGedreht ? 'Wieder aufdrehen' : 'Zudrehen';
        literText.textContent = zuGedreht ? 'und keiner mehr dazu. Jetzt in Ruhe anrufen.' : 'sind aus einem geplatzten Rohr gelaufen, seit Sie hier lesen.';
    }
    function schalte(zu) { zuGedreht = zu; drehZiel = zu ? VOLL : 0; if (!zu) { liter = 0; } beschrifte(); hahnLauf(); }
    function hahnBild(t) {
        hahnLaeuft = false;
        var dt = klemme(t - hahnZeit, 0, 100) / 1000; hahnZeit = t;
        if (griffRad === null) drehung += (drehZiel - drehung) * (ruhig ? 1 : 1 - Math.exp(-dt / 0.32));
        var fluss = klemme(1 - drehung / VOLL, 0, 1); if (fluss < 0.02) fluss = 0;
        if (hahnDa) liter += dt * 0.5 * fluss;
        var soll = zuGedreht ? 0 : Math.min(38, liter * 1.6);
        stand += (soll - stand) * (ruhig ? 1 : 1 - Math.exp(-dt / 0.9));
        radBild.style.transform = 'rotate(' + drehung.toFixed(1) + 'deg)';
        wasser.style.transform = 'translateY(' + (-stand).toFixed(2) + '%)';
        wasser.style.opacity = stand < 0.2 ? 0 : 1;
        literEl.textContent = liter.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
        if (hahnDa && !(zuGedreht && Math.abs(drehZiel - drehung) < 0.2 && stand < 0.05)) hahnLauf();
    }
    function hahnLauf() { if (!hahnLaeuft) { hahnLaeuft = true; if (performance.now() - hahnZeit > 200) hahnZeit = performance.now(); requestAnimationFrame(hahnBild); } }
    hahnKnopf.addEventListener('click', function () { schalte(!zuGedreht); });
    rad.addEventListener('pointerdown', function (e) { rad.setPointerCapture(e.pointerId); griffRad = winkel(e, rad); bewegt = 0; });
    rad.addEventListener('pointermove', function (e) {
        if (griffRad === null) return;
        var w = winkel(e, rad), d = dreh(w, griffRad); griffRad = w; bewegt += Math.abs(d);
        drehung = klemme(drehung + d, 0, VOLL); hahnLauf();
    });
    function los() {
        if (griffRad === null) return; griffRad = null;
        if (bewegt < 6) return;
        var zu = drehung > VOLL * 0.45;
        if (zu !== zuGedreht) schalte(zu); else { drehZiel = zu ? VOLL : 0; hahnLauf(); }
    }
    rad.addEventListener('pointerup', los); rad.addEventListener('pointercancel', los);
    rad.addEventListener('click', function () { if (bewegt < 6) schalte(!zuGedreht); bewegt = 0; });
    new IntersectionObserver(function (e) { hahnDa = e[0].isIntersecting; if (hahnDa) hahnLauf(); }, { threshold: 0.35 }).observe(hahn);
    beschrifte();

    function allesNeu() { messe(); lies(); rohr(); }
    window.addEventListener('scroll', function () { lies(); rohr(); }, { passive: true });
    window.addEventListener('resize', allesNeu);
    window.addEventListener('load', allesNeu);
    allesNeu();
    window.__vorlauf = { stand: function () { return { p: p, x: ist.x, y: ist.y, grad: grad, liter: liter, zu: zuGedreht, drehung: drehung }; } };
})();
