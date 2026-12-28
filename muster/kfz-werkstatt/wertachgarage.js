/* Wertachgarage, Musterseite von MW Webdesign.
   Scrollen fährt den Prüfgang ab und hakt den Auftrag ab, die Leistungswahl zeigt das Foto zur Arbeit
   und rechnet Beispielpreis und Dauer zusammen. */
(function () {
    'use strict';
    var root = document.documentElement;
    var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]ruhig=1/.test(location.search);
    root.classList.add('js');
    if (ruhig) root.classList.add('ruhig');

    function $(s, el) { return (el || document).querySelector(s); }
    function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
    function klemme(x, a, b) { return x < a ? a : x > b ? b : x; }
    function glatt(a, b, x) { var t = klemme((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
    var FOTOS = ['0', '1', '2', '3', '4', '5', '6', 'reifen', 'klima'];

    // ---------- Hinweis, Demo-Knöpfe, Formular ----------
    var hinweis = $('#muster-hinweis');
    function blinke() { if (!hinweis) return; hinweis.classList.remove('blinkt'); void hinweis.offsetWidth; hinweis.classList.add('blinkt'); }
    var toast = document.createElement('p'), toastUhr = 0;
    toast.className = 'toast'; toast.setAttribute('role', 'status'); toast.hidden = true;
    document.body.appendChild(toast);
    function melde(text) {
        toast.textContent = text; toast.hidden = false; blinke();
        window.clearTimeout(toastUhr);
        toastUhr = window.setTimeout(function () { toast.hidden = true; }, 4500);
    }
    $$('[data-demo]').forEach(function (a) {
        a.addEventListener('click', function () { melde('Das ist eine Musterseite: Es wurde nichts gesendet. Die Nummer ist erfunden.'); });
    });
    var form = $('#anfrage'), ok = $('#anfrage-ok');
    if (form) form.addEventListener('submit', function (e) { e.preventDefault(); ok.hidden = false; blinke(); });

    // ---------- Fotos, alle aus derselben Halle ----------
    function serie(canvas, neu) {
        return (window.Fotoserie && canvas) ? window.Fotoserie.starte(canvas, { namen: FOTOS.map(function (n) { return 'bilder/kfz-' + n; }), klein: 1000, b: 2000, h: 1131, neu: neu }) : null;
    }
    // Bildmitte je Foto für schmale Ausschnitte
    var MITTE = [0.72, 0.74, 0.76, 0.62, 0.68, 0.76, 0.68, 0.76, 0.64];

    // ---------- Prüfgang ----------
    var gang = $('#pruefgang'), halle = $('#halle'), blatt = $('#blatt'), auftakt = $('#auftakt'), abschluss = $('#abschluss');
    var positionen = $$('#positionen li'), messwerte = $$('.messwert');
    var T_MAX = 7.6;
    // Foto je Station: 0 Auftakt, 1 Bühne, 2 Räder, 3 Unterboden, 4 Auspuff, 5 Öl, 6 Licht, 7 Abschluss
    var BILD = [0, 1, 2, 3, 4, 5, 6, 0];
    // Wo der Messwert im Foto sitzt
    var PUNKT = { 1: [0.53, 0.56], 2: [0.75, 0.83], 3: [0.72, 0.44], 4: [0.8, 0.33], 5: [0.68, 0.7], 6: [0.53, 0.54] };
    var lage = { w: 1, h: 1, schmal: false, blattR: 1, blattO: 1, auftaktU: 0 };
    var stand = { t: 0, S: 0 };
    var aktiv = -1, fertig = null;

    var buehne = $('#auto');
    var szene = serie(buehne, function () { messen(); });
    function schilder(versatz) {
        messwerte.forEach(function (el) {
            var k = +el.getAttribute('data-station'), w = klemme(1 - Math.abs(stand.S - k) * 2.2, 0, 1);
            el.style.opacity = w.toFixed(2);
            if (w < 0.02) return;
            var q = szene.projiziere(PUNKT[k]);
            var minX = lage.schmal ? 10 : lage.blattR + 10, maxX = lage.w - el.offsetWidth - 10, maxY = (lage.schmal ? lage.blattO : lage.h) - el.offsetHeight - 10;
            var x = klemme(q[0] + 14, minX, Math.max(minX, maxX)), y = klemme(q[1] + versatz - el.offsetHeight / 2, 10, Math.max(10, maxY));
            el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
        });
    }
    if (!szene) root.classList.add('ohne-bild');

    function vermessen() {
        lage.w = halle.clientWidth || 1; lage.h = halle.clientHeight || 1;
        lage.schmal = lage.w < 760;
        lage.blattR = blatt.offsetLeft + blatt.offsetWidth; lage.blattO = blatt.offsetTop;
        lage.auftaktU = auftakt.offsetTop + auftakt.offsetHeight;
    }
    function messen() {
        if (!gang) return;
        vermessen();
        var oben = parseFloat(window.getComputedStyle(halle).top) || 0;
        var r = gang.getBoundingClientRect();
        var p = klemme((oben - r.top) / Math.max(1, r.height - halle.offsetHeight), 0, 1);
        var t = p * T_MAX, f = Math.floor(t), S = Math.min(7, f + glatt(0.55, 1, t - f));
        stand.t = t; stand.S = S;

        // Texte über der Halle
        var aus = glatt(0.12, 0.55, t), ein = glatt(0.45, 0.9, t);
        auftakt.style.opacity = (1 - aus).toFixed(3);
        auftakt.style.transform = 'translateY(' + (-36 * aus).toFixed(1) + 'px)';
        auftakt.style.visibility = aus > 0.98 ? 'hidden' : 'visible';
        blatt.style.opacity = ein.toFixed(3);
        blatt.style.transform = lage.schmal ? 'translateY(' + (24 * (1 - ein)).toFixed(1) + 'px)' : 'translateX(' + (-32 * (1 - ein)).toFixed(1) + 'px)';
        blatt.style.visibility = ein < 0.02 ? 'hidden' : 'visible';

        var jetzt = Math.round(S), istFertig = t > 6.75;
        if (jetzt !== aktiv) {
            aktiv = jetzt;
            positionen.forEach(function (li) {
                var k = +li.getAttribute('data-station');
                li.classList.toggle('jetzt', k === jetzt);
                var b = $('button', li);
                if (k === jetzt) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
            });
        }
        positionen.forEach(function (li) { li.classList.toggle('erledigt', t > +li.getAttribute('data-station') + 0.8); });
        if (istFertig !== fertig) { fertig = istFertig; blatt.classList.toggle('fertig', istFertig); abschluss.setAttribute('aria-hidden', istFertig ? 'false' : 'true'); }

        if (!szene) return;
        var a = Math.floor(S), b = Math.min(7, a + 1), m = S - a;
        // Auf dem Handy steht das Foto erst unter dem Text und rückt dann über das Auftragsblatt
        var unten = lage.schmal ? Math.round(Math.max(lage.auftaktU + 14, lage.h - buehne.offsetHeight) * (1 - glatt(0.1, 0.8, t))) : 0;
        buehne.style.transform = unten ? 'translateY(' + unten + 'px)' : 'none';
        szene.zeichne([[BILD[a], 1], [BILD[b], m]], { fx: lage.schmal ? MITTE[BILD[a]] + (MITTE[BILD[b]] - MITTE[BILD[a]]) * m : 0.5, fy: 0.5, zoom: 1 });
        szene.lade(BILD[b]); if (t > 0.05 && b < 7) szene.lade(BILD[b + 1]);
        schilder(unten);
    }

    // Positionen anklicken: zur Stelle im Prüfgang springen
    $$('#positionen button').forEach(function (b) {
        b.addEventListener('click', function () {
            var k = +b.getAttribute('data-station');
            var oben = parseFloat(window.getComputedStyle(halle).top) || 0;
            var spanne = gang.offsetHeight - halle.offsetHeight;
            var y = gang.getBoundingClientRect().top + window.pageYOffset - oben + spanne * (k + 0.25) / T_MAX;
            window.scrollTo({ top: Math.round(y), behavior: ruhig ? 'auto' : 'smooth' });
        });
    });
    // ---------- Leistungswahl ----------
    var LEISTUNG = {
        inspektion: { name: 'Inspektion', preis: 189, std: 2.5, foto: 5, text: 'Inspektion: Das Altöl läuft ab, der neue Filter liegt bereit.' },
        bremsen: { name: 'Bremsen', preis: 289, std: 2, foto: 2, text: 'Bremsen: Das Rad ist ab, wir messen die Scheibe.' },
        reifen: { name: 'Reifenwechsel', preis: 49, std: 0.75, foto: 7, text: 'Reifenwechsel: Die Winterräder kommen drauf.' },
        hu: { name: 'HU-Vorbereitung', preis: 69, std: 1, foto: 3, text: 'HU-Vorbereitung: Mit der Lampe am Unterboden entlang.' },
        klima: { name: 'Klimaservice', preis: 119, std: 1, foto: 8, text: 'Klimaservice: Das Gerät saugt ab und befüllt neu.' }
    };
    var KLASSE = { klein: { f: 1, z: 1, name: 'Kleinwagen' }, mittel: { f: 1.15, z: 1, name: 'Kompakt, Mittelklasse' }, gross: { f: 1.35, z: 1.25, name: 'SUV, Transporter' } };
    var gewaehlt = [], klasse = 'klein', fokus = null;
    var vorschau = $('#vorschau'), vText = $('#vorschau-text');
    var wahl = serie($('#auto-wahl'), function () { zeichneWahl(); }), blende = { alt: 0, neu: 0, f: 1, uhr: 0 };
    if (!wahl && vorschau) vorschau.classList.add('ohne-bild');

    function euro(x) { return x.toLocaleString('de-DE') + ' €'; }
    function stunden(x) { return (Math.round(x * 4) / 4).toLocaleString('de-DE') + ' Std.'; }
    function preisVon(key) { var f = KLASSE[klasse].f, p = LEISTUNG[key].preis; return f === 1 ? p : Math.round(p * f / 10) * 10 - 1; }

    function zeichneWahl() {
        if (!wahl) return;
        var f = blende.f * blende.f * (3 - 2 * blende.f), m = MITTE[blende.alt] + (MITTE[blende.neu] - MITTE[blende.alt]) * f;
        wahl.zeichne([[blende.alt, 1], [blende.neu, f]], { fx: m, fy: 0.5, zoom: 1 });
    }
    function wahlBild() {
        if (!wahl) return;
        var neu = fokus ? LEISTUNG[fokus].foto : 0;
        if (neu !== blende.neu) {
            blende = { alt: blende.neu, neu: neu, f: ruhig ? 1 : 0, uhr: 0 };
            var diese = blende, img = wahl.lade(neu);
            window.requestAnimationFrame(function schritt(t) {
                if (blende !== diese || blende.f >= 1) return;
                // erst überblenden, wenn das neue Foto da ist
                if (img.fertig) { blende.f = Math.min(1, blende.f + (blende.uhr ? Math.min(60, t - blende.uhr) : 16) / 450); blende.uhr = t; zeichneWahl(); }
                window.requestAnimationFrame(schritt);
            });
        }
        zeichneWahl();
    }
    function rechne() {
        var summe = 0, zeit = 0, liste = $('#summe-liste');
        $$('#leistungen button').forEach(function (b) {
            var key = b.getAttribute('data-leistung');
            $('.l-preis', b).textContent = 'ab ' + euro(preisVon(key));
            b.setAttribute('aria-pressed', gewaehlt.indexOf(key) >= 0 ? 'true' : 'false');
        });
        $$('#klasse button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-klasse') === klasse ? 'true' : 'false'); });
        liste.textContent = '';
        gewaehlt.forEach(function (key) {
            var p = preisVon(key), h = LEISTUNG[key].std * KLASSE[klasse].z;
            summe += p; zeit += h;
            var li = document.createElement('li'), n = document.createElement('span'), w = document.createElement('span');
            n.textContent = LEISTUNG[key].name + ', ' + stunden(h); w.textContent = 'ab ' + euro(p);
            li.appendChild(n); li.appendChild(w); liste.appendChild(li);
        });
        if (!gewaehlt.length) { var leer = document.createElement('li'); leer.className = 'leer'; leer.textContent = 'Noch keine Leistung gewählt.'; liste.appendChild(leer); }
        $('#summe-preis').textContent = gewaehlt.length ? 'ab ' + euro(summe) : '0 €';
        $('#summe-zeit').textContent = gewaehlt.length ? 'ca. ' + stunden(zeit) : '0 Std.';
        $('#summe-abholung').textContent = !gewaehlt.length ? 'nach Absprache' : zeit <= 5 ? 'am selben Tag' : 'am nächsten Werktag';
        vText.textContent = fokus ? LEISTUNG[fokus].text : 'Wählen Sie eine Leistung, dann zeigt das Foto die Arbeit.';
        wahlBild();
        return { summe: summe, zeit: zeit };
    }
    $$('#leistungen button').forEach(function (b) {
        b.addEventListener('click', function () {
            var key = b.getAttribute('data-leistung'), i = gewaehlt.indexOf(key);
            if (i >= 0) { gewaehlt.splice(i, 1); if (fokus === key) fokus = gewaehlt.length ? gewaehlt[gewaehlt.length - 1] : null; }
            else { gewaehlt.push(key); fokus = key; }
            rechne();
        });
    });
    $$('#klasse button').forEach(function (b) {
        b.addEventListener('click', function () { klasse = b.getAttribute('data-klasse'); rechne(); });
    });
    var uebernehmen = $('#uebernehmen');
    if (uebernehmen) uebernehmen.addEventListener('click', function () {
        var r = rechne(), feldL = $('#anfrage-leistung');
        feldL.value = gewaehlt.length
            ? gewaehlt.map(function (k) { return LEISTUNG[k].name; }).join(', ') + ' für ' + KLASSE[klasse].name + ', Beispielpreis ab ' + euro(r.summe) + ', ca. ' + stunden(r.zeit)
            : '';
        var ziel = $('#termin');
        window.scrollTo({ top: ziel.getBoundingClientRect().top + window.pageYOffset - 70, behavior: ruhig ? 'auto' : 'smooth' });
        try { feldL.focus({ preventScroll: true }); } catch (err) { feldL.focus(); }
    });

    window.addEventListener('scroll', messen, { passive: true });
    window.addEventListener('resize', function () { messen(); wahlBild(); }, { passive: true });
    window.addEventListener('load', function () { messen(); wahlBild(); });
    messen();
    rechne();
})();
