/* Eisenhof, Musterseite von MW Webdesign.
   Die Seite ist eine Trainingseinheit. Oben liegt eine Langhantel: Knöpfe laden Scheiben auf,
   Tarif und Planzeile legen eine Beladung auf. Stange und Scheiben sind Fotos; die Scheiben werden einzeln auf die Hülsen gezeichnet. */
(function () {
    'use strict';
    var root = document.documentElement;
    var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]ruhig=1/.test(location.search);
    root.classList.add('js');
    if (ruhig) root.classList.add('ruhig');

    function $(s, el) { return (el || document).querySelector(s); }
    function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
    function klemme(x, a, b) { return x < a ? a : x > b ? b : x; }
    function misch(a, b, t) { return a + (b - a) * t; }
    function weich(t) { t = klemme(t, 0, 1); return t * t * (3 - 2 * t); }
    function aus(t) { t = klemme(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
    function kg(z) { return String(z).replace('.', ','); }

    // ---------- Muster-Hinweis, Demo-Verweise, Formular ----------
    var hinweis = $('#muster-hinweis');
    function blinke() { if (!hinweis) return; hinweis.classList.remove('blinkt'); void hinweis.offsetWidth; hinweis.classList.add('blinkt'); }
    $$('[data-demo]').forEach(function (a) { a.addEventListener('click', blinke); });
    var form = $('#probe'), ok = $('#probe-ok');
    if (form) form.addEventListener('submit', function (e) { e.preventDefault(); ok.hidden = false; blinke(); });

    // ---------- Kursplan: heute markieren, am Handy ein Tag zur Zeit ----------
    var tage = $$('.tag'), tagKnoepfe = $$('#tagwahl button');
    var heute = (new Date().getDay() + 6) % 7;
    function zeigeTag(i) {
        tage.forEach(function (t, j) { t.classList.toggle('offen', j === i); });
        tagKnoepfe.forEach(function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
    }
    if (tage.length) {
        tage[heute].classList.add('heute'); tage[heute].setAttribute('aria-current', 'date');
        if (tagKnoepfe[heute]) tagKnoepfe[heute].classList.add('heute');
        tagKnoepfe.forEach(function (b, i) { b.addEventListener('click', function () { zeigeTag(i); }); });
        zeigeTag(heute);
    }

    // ---------- Die Hantel ----------
    var buehne = $('#buehne'), flaeche = $('#flaeche'), canvas = $('#hantel'), kopf = $('#kopf'), leiste = $('#leiste');
    var FB = 2688, FH = 1152;
    var hantel = (window.Fotoserie && canvas) ? window.Fotoserie.starte(canvas, { namen: ['bilder/hantel'], klein: 1400, b: FB, h: FH, neu: function () { fordere(); } }) : null;
    if (!hantel) root.classList.add('ohne-bild');
    // Alle Maße in Bildpunkten des Hantelfotos: Achse, Anschlag und Ende der Hülsen, Platz je Hülse; t Dicke, h Durchmesser
    var MA = { ACHSE: 604, RECHTS: 2302, LINKS: 390, HUELSE: 284, FREI: 274 };
    var SCH = {
        '20': { kg: 20, t: 52, h: 508 }, '10': { kg: 10, t: 35, h: 506 },
        '5': { kg: 5, t: 25, h: 290 }, '2.5': { kg: 2.5, t: 21, h: 236 }
    };
    if (hantel) Object.keys(SCH).forEach(function (n) {
        var b = new Image(); b.onload = function () { SCH[n].da = true; fordere(); };
        b.src = 'bilder/scheibe-' + n.replace('.', '-') + '.webp'; SCH[n].bild = b;
    });
    var STANGE = 20, FOLGE = ['20', '10', '5', '2.5'];

    // Beladung einer Seite, von innen nach außen. s: 0 = noch draußen, 1 = sitzt. raus: wird gerade abgezogen.
    var scheiben = [];
    function neu(typ, warte) { return { typ: typ, s: ruhig ? 1 : -warte, raus: false, x: 0 }; }
    function drauf() { return scheiben.filter(function (e) { return !e.raus; }); }
    function dicke() { return drauf().reduce(function (a, e) { return a + SCH[e.typ].t + 1; }, 0); }
    function gewicht() { return STANGE + 2 * drauf().reduce(function (a, e) { return a + SCH[e.typ].kg; }, 0); }
    function passt(typ) { return dicke() + SCH[typ].t <= MA.FREI; }
    function zerlege(gesamt) {
        var rest = (gesamt - STANGE) / 2, liste = [];
        FOLGE.forEach(function (t) { while (rest >= SCH[t].kg - 1e-6) { liste.push(t); rest -= SCH[t].kg; } });
        return liste;
    }
    function lade(typ) { if (!SCH[typ] || !passt(typ)) return; scheiben.push(neu(typ, 0)); nachLaden(); }
    function ablade() {
        var d = drauf(); if (!d.length) return;
        if (ruhig) scheiben.splice(scheiben.indexOf(d[d.length - 1]), 1); else d[d.length - 1].raus = true;
        nachLaden();
    }
    function setze(liste) {
        var d = drauf(), gleich = 0, i;
        while (gleich < d.length && gleich < liste.length && d[gleich].typ === liste[gleich]) gleich++;
        for (i = gleich; i < d.length; i++) d[i].raus = true;
        if (ruhig) scheiben = scheiben.filter(function (e) { return !e.raus; });
        for (i = gleich; i < liste.length; i++) scheiben.push(neu(liste[i], (i - gleich) * 0.22));
        nachLaden();
    }

    // Zählwerk und Knöpfe
    var ziffern = $$('#zaehlwerk .rolle i'), ansage = $('#ansage'), aufteilung = $('#aufteilung'), ladeKnoepfe = $$('[data-lade]'), abKnopf = $('#abladen');
    function nachLaden() {
        var g = gewicht(), je = (g - STANGE) / 2, text = ('000' + Math.round(g)).slice(-3);
        ziffern.forEach(function (el, i) { el.style.transform = 'translateY(' + (-10 * Number(text.charAt(i))) + '%)'; });
        var voll = !FOLGE.some(passt);
        if (aufteilung) aufteilung.textContent = 'Stange 20 kg' + (je > 0 ? ' + 2 × ' + kg(je) + ' kg' : ', Hülsen leer') + (voll ? '. Die Hülsen sind voll.' : '');
        if (ansage) ansage.textContent = 'Gesamtgewicht ' + kg(g) + ' Kilogramm' + (voll ? ', die Hülsen sind voll' : '');
        ladeKnoepfe.forEach(function (b) { b.disabled = !passt(b.getAttribute('data-lade')); });
        if (abKnopf) abKnopf.disabled = drauf().length === 0;
        fordere();
    }
    ladeKnoepfe.forEach(function (b) { b.addEventListener('click', function () { lade(b.getAttribute('data-lade')); }); });
    if (abKnopf) abKnopf.addEventListener('click', ablade);

    // Planzeilen und Tarife legen ihre Beladung auf
    $$('[data-kg]').forEach(function (b) {
        b.addEventListener('click', function () {
            setze(zerlege(Number(b.getAttribute('data-kg'))));
            $$('[data-kg]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        });
    });
    var tarife = $$('.tarif'), tarifSatz = $('#tarif-satz'), tarifFeld = $('#probe-tarif');
    tarife.forEach(function (b) {
        b.addEventListener('click', function () {
            tarife.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
            var preis = Number(b.getAttribute('data-preis'));
            setze(zerlege(preis));
            if (tarifSatz) tarifSatz.textContent = b.getAttribute('data-name') + ': ' + preis + ' € liegen jetzt als ' + preis + ' kg auf der Stange.';
            if (tarifFeld) tarifFeld.value = b.getAttribute('data-name');
        });
    });

    // ---------- Lage beim Scrollen ----------
    var saetze = $$('.satz'), menue = $$('#menue a'), satz3 = $('#satz-3'), aufwaermen = $('#aufwaermen');
    var ziel = { p: 0, y0: 0 }, ist = { p: 0 };
    var sichtbar = true, laeuft = false, zuletzt = 0, aktiv = -1, erstes = true;
    var wegStart = 1, wegEnde = 2;

    function vermessen() {
        if (!buehne) return;
        var kh = kopf ? kopf.offsetHeight : 0, band = (flaeche && parseFloat(window.getComputedStyle(flaeche).minHeight)) || 200, lh = leiste ? leiste.offsetHeight : 0;
        var frei = Math.max(0, buehne.offsetHeight - band - lh);
        buehne.style.top = (kh - frei) + 'px';
        wegStart = Math.max(1, frei);
        var oben = satz3 ? satz3.getBoundingClientRect().top + window.pageYOffset : wegStart * 3;
        wegEnde = Math.max(wegStart + 200, oben - kh - band - lh - window.innerHeight * 0.1);
    }
    function messen() {
        var y = window.pageYOffset, kh = kopf ? kopf.offsetHeight : 0;
        var p1 = klemme(y / wegStart, 0, 1), q = klemme((y - wegStart) / (wegEnde - wegStart), 0, 1);
        ziel.p = 0.3 * p1 + 0.7 * q; ziel.p1 = p1;
        if (flaeche) ziel.y0 = klemme(kh - flaeche.getBoundingClientRect().top, 0, 4000);
        // Welcher Satz läuft, welcher ist erledigt
        var linie = (buehne ? Math.max(kh, buehne.getBoundingClientRect().bottom) : kh) + window.innerHeight * 0.18, neuA = -1;
        saetze.forEach(function (el, i) {
            var r = el.getBoundingClientRect();
            if (r.top <= linie) neuA = i;
            el.classList.toggle('erledigt', r.bottom < linie);
        });
        if (neuA !== aktiv) {
            aktiv = neuA;
            menue.forEach(function (a) { if (aktiv >= 0 && a.getAttribute('href') === '#' + saetze[aktiv].id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
        }
    }

    var schildStange = $('#schild-stange'), schildSeite = $('#schild-seite');
    function schild(el, punkt, dx, dy, text) {
        if (!el) return;
        var q = hantel.projiziere(punkt), b = flaeche.clientWidth, h = flaeche.clientHeight;
        if (text !== undefined && el.textContent !== text) el.textContent = text;
        var w = el.offsetWidth, hh = el.offsetHeight;
        if (!q) { el.style.opacity = '0'; return; }
        var x = klemme(q[0] + dx - (dx === 0 ? w / 2 : 0), 6, b - w - 6), y = q[1] + dy;
        el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
        el.style.opacity = (y < ziel.y0 + 6 || y + hh > h - 4 || q[0] < -20 || q[0] > b + 20) ? '0' : '1';
    }

    function bild(t) {
        laeuft = false;
        if (!hantel || !sichtbar) { zuletzt = 0; return; }
        var dt = Math.min(120, zuletzt ? t - zuletzt : 16) / 1000; zuletzt = t;
        var offen = false, i, e, k = ruhig || erstes ? 1 : 1 - Math.exp(-dt / 0.16);
        erstes = false;

        // Scheiben schieben sich auf, abgezogene gleiten hinaus
        var geht = scheiben.some(function (x) { return x.raus; });
        for (i = scheiben.length - 1; i >= 0; i--) {
            e = scheiben[i];
            if (e.raus) { e.s -= dt / 0.34; if (e.s <= 0) scheiben.splice(i, 1); offen = true; }
            else if (e.s < 1) { if (!geht) e.s = Math.min(1, e.s + dt / 0.55); offen = true; }
        }
        ist.p = Math.abs(ziel.p - ist.p) < 0.0008 ? ziel.p : ist.p + (ziel.p - ist.p) * k;
        if (ist.p !== ziel.p) offen = true;

        // Ausschnitt: am Rechner die ganze Stange, am Handy die rechte Hülse; die Achse liegt immer mittig im sichtbaren Streifen
        var b = flaeche.clientWidth, hF = flaeche.clientHeight, y0 = Math.min(ziel.y0, hF - 40), mitte = (y0 + hF) / 2;
        var schmal = b < 900, s = schmal ? Math.max(b / 1250, (hF - y0) * 0.8 / 508) : b / FB;
        s = Math.max(s, mitte / MA.ACHSE, (hF - mitte) / (FH - MA.ACHSE), b / FB) * (1 + 0.03 * weich(ist.p));
        var halb = b / 2 / (FB * s), fx = schmal ? klemme(0.865, halb, 1 - halb) : 0.5;
        hantel.zeichne([[0, 1]], { s: s, fx: fx, x: b / 2, y: mitte, fy: MA.ACHSE / FH });

        // Scheiben von innen nach außen, links gespiegelt
        var c = hantel.ctx, lauf = 1;
        if (hantel.lade(0).fertig) scheiben.forEach(function (x) {
            var d = SCH[x.typ], f = aus(x.s);
            if (!x.raus) { x.x = lauf; lauf += d.t + 1; }
            if (x.s <= 0 || !d.da) return;
            var weg = x.x + (1 - f) * (MA.HUELSE - x.x + 120), o = (MA.ACHSE - d.h / 2) / FH;
            c.save();
            c.globalAlpha = klemme(x.s * 3.5, 0, 1);
            c.shadowColor = 'rgba(8,9,8,.5)'; c.shadowBlur = 14 * s; c.shadowOffsetY = 5 * s;
            var r = hantel.projiziere([(MA.RECHTS + weg) / FB, o]), l = hantel.projiziere([(MA.LINKS - weg) / FB, o]);
            c.drawImage(d.bild, r[0], r[1], d.t * s, d.h * s);
            c.translate(l[0], 0); c.scale(-1, 1);
            c.drawImage(d.bild, 0, l[1], d.t * s, d.h * s);
            c.restore();
        });
        var je = (gewicht() - STANGE) / 2;
        schild(schildStange, [schmal ? 0.74 : 0.5, MA.ACHSE / FH], 0, 26 * s + 8, 'Stange 20 kg');
        schild(schildSeite, [(MA.RECHTS + MA.HUELSE) / FB, MA.ACHSE / FH], -70, 32 * s + 8, je > 0 ? 'je Seite ' + kg(je) + ' kg' : 'Hülse leer');
        if (offen) fordere(); else zuletzt = 0;
    }
    function fordere() { if (!laeuft) { laeuft = true; window.requestAnimationFrame(bild); } }
    function beiScroll() { messen(); fordere(); }
    function beiGroesse() { vermessen(); messen(); fordere(); }

    if (hantel) {
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (e) { sichtbar = e[0].isIntersecting; if (sichtbar) fordere(); }).observe(flaeche);
        }
        if ('ResizeObserver' in window) new ResizeObserver(beiGroesse).observe(buehne);
        document.addEventListener('visibilitychange', function () { if (!document.hidden) fordere(); });
    }

    scheiben.push({ typ: '20', s: 1, raus: false, x: 0 });
    nachLaden();
    window.addEventListener('scroll', beiScroll, { passive: true });
    window.addEventListener('resize', beiGroesse, { passive: true });
    window.addEventListener('load', beiGroesse);
    beiGroesse();
})();
