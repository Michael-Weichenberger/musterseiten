/* Kanzlei Lindhof, Musterseite von MW Webdesign.
   Die Wahl des Mandantentyps steuert Szene, Kalender und Preistabelle.
   Scrollen räumt den Schreibtisch auf und füllt das Regal, ein Klick zieht einen Ordner heraus.
   Alles sind Fotos derselben Szene; die Ordner werden einzeln daraus ausgeschnitten und eingeblendet. */
(function () {
    'use strict';
    var root = document.documentElement;
    var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]ruhig=1/.test(location.search);
    root.classList.add('js');
    if (ruhig) root.classList.add('ruhig');

    function $(s, el) { return (el || document).querySelector(s); }
    function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
    function klemme(x, a, b) { return x < a ? a : x > b ? b : x; }
    function neu(tag, klasse, text) { var e = document.createElement(tag); if (klasse) e.className = klasse; if (text !== undefined) e.textContent = text; return e; }

    // ---------- Inhalte ----------
    var NAMEN = ['Einnahmen', 'Ausgaben', 'Lohn', 'Umsatzsteuer', 'Miete', 'Bescheide'];
    var TYPEN = {
        angestellt: { name: 'Angestellte', ordner: [1, 2, 5] },
        selbst: { name: 'Selbstständige', ordner: [0, 1, 3, 5] },
        gmbh: { name: 'eine GmbH', ordner: [0, 1, 2, 3, 5] },
        vermieter: { name: 'Vermieter', ordner: [1, 4, 5] }
    };
    // je Ordner und Typ: [was hineingehört (drei Zeilen), was die Kanzlei damit macht] oder ein Satz, warum er leer bleibt
    var AKTEN = [
        {
            angestellt: 'Ihr Gehalt steht im Ordner Lohn. Eigene Rechnungen schreiben Sie in der Regel nicht.',
            selbst: [['Ausgangsrechnungen', 'Kontoauszüge mit Zahlungseingängen', 'Kassenberichte, falls Sie bar kassieren'], 'Wir gleichen Rechnungen mit dem Konto ab und sagen Ihnen, welche noch offen sind.'],
            gmbh: [['Ausgangsrechnungen', 'Kontoauszüge aller Geschäftskonten', 'Verträge mit laufenden Erlösen'], 'Wir buchen die Erlöse monatlich und schicken Ihnen eine Auswertung mit den offenen Posten.'],
            vermieter: 'Ihre Mieteinnahmen stehen im Ordner Miete.'
        },
        {
            angestellt: [['Fahrten zur Arbeit, Fortbildung, Arbeitsmittel', 'Handwerker- und Haushaltsrechnungen', 'Spendenquittungen, Kinderbetreuung'], 'Wir prüfen, was sich absetzen lässt, und tragen es an der richtigen Stelle der Erklärung ein.'],
            selbst: [['Eingangsrechnungen und Quittungen', 'Fahrzeugkosten und Fahrtenbuch', 'Miete, Versicherungen, Software'], 'Wir buchen jeden Beleg, ziehen die Vorsteuer und melden uns, wenn eine Rechnung unvollständig ist.'],
            gmbh: [['Eingangsrechnungen', 'Leasing- und Mietverträge', 'Reisekosten und Bewirtungsbelege'], 'Wir buchen laufend, prüfen den Vorsteuerabzug und bereiten die Zahlungsläufe vor.'],
            vermieter: [['Handwerkerrechnungen für die Wohnung', 'Zinsbescheinigung der Bank', 'Grundsteuer, Versicherung, Hausgeld'], 'Wir ordnen die Kosten der Wohnung zu und verteilen größere Reparaturen auf mehrere Jahre, wenn das für Sie günstiger ist.']
        },
        {
            angestellt: [['Lohnsteuerbescheinigung des Arbeitgebers', 'Bescheinigungen über Kranken- oder Elterngeld', 'Nachweise zur Altersvorsorge'], 'Wir übernehmen die Zahlen in die Erklärung und rechnen aus, ob eine Erstattung zu erwarten ist.'],
            selbst: 'Solange Sie niemanden beschäftigen, bleibt dieser Ordner leer.',
            gmbh: [['Arbeitsverträge und Stundenzettel', 'Krankmeldungen und Urlaubslisten', 'Meldungen der Krankenkassen'], 'Wir rechnen die Löhne monatlich ab, melden Lohnsteuer und Sozialabgaben und stellen die Abrechnungen bereit.'],
            vermieter: 'Als privater Vermieter beschäftigen Sie in der Regel niemanden.'
        },
        {
            angestellt: 'Umsatzsteuer betrifft Unternehmer. Für Angestellte bleibt dieser Ordner leer.',
            selbst: [['Rechnungen mit ausgewiesener Umsatzsteuer', 'Belege aus dem EU-Ausland', 'Bescheid über die Dauerfristverlängerung'], 'Wir erstellen die Voranmeldung, in der Regel vierteljährlich, und nennen Ihnen den Betrag vor dem Abbuchungstag.'],
            gmbh: [['Ein- und Ausgangsrechnungen des Monats', 'Belege zu Lieferungen ins Ausland', 'Zusammenfassende Meldungen'], 'Wir geben die Voranmeldung in der Regel monatlich ab und stimmen sie mit der Buchhaltung ab.'],
            vermieter: 'Wohnungen werden in der Regel ohne Umsatzsteuer vermietet.'
        },
        {
            angestellt: 'Ohne vermietete Wohnung bleibt dieser Ordner leer.',
            selbst: 'Die Miete für Ihr Büro gehört in den Ordner Ausgaben.',
            gmbh: 'Die Miete für Geschäftsräume gehört in den Ordner Ausgaben.',
            vermieter: [['Mietverträge und Mieteingänge', 'Nebenkostenabrechnung', 'Kaufvertrag und Darlehensunterlagen'], 'Wir erstellen die Anlage V, berechnen die Abschreibung des Gebäudes und sehen die Nebenkostenabrechnung durch.']
        },
        {
            angestellt: [['Steuerbescheide der letzten Jahre', 'Schreiben vom Finanzamt', 'Bescheide über Kindergeld'], 'Wir prüfen jeden Bescheid gegen die Erklärung. Die Einspruchsfrist beträgt in der Regel einen Monat.'],
            selbst: [['Steuer- und Vorauszahlungsbescheide', 'Schreiben vom Finanzamt', 'Bescheide von Krankenkasse und Kammer'], 'Wir prüfen jeden Bescheid, legen bei Fehlern Einspruch ein und lassen Vorauszahlungen anpassen.'],
            gmbh: [['Körperschaft- und Gewerbesteuerbescheide', 'Prüfungsanordnungen', 'Bescheide der Sozialversicherung'], 'Wir prüfen Bescheide, begleiten Betriebsprüfungen und führen den Schriftverkehr mit dem Finanzamt.'],
            vermieter: [['Einkommensteuerbescheide', 'Grundsteuerbescheid der Gemeinde', 'Schreiben vom Finanzamt'], 'Wir prüfen die Bescheide und beantragen, falls nötig, eine Anpassung der Vorauszahlungen.']
        }
    ];
    var MONATE = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
    var MONATE_LANG = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
    var ALLE = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], Q_UST = [0, 3, 6, 9], Q_EST = [2, 5, 8, 11], Q_GEW = [1, 4, 7, 10];
    // Name, Tag, Monate, Erläuterung, Art (a abgeben, z zahlen, k Vorschlag der Kanzlei)
    var TERMINE = {
        angestellt: [
            ['Lohnsteuerbescheinigung liegt vor', '28.', [1], 'Ihr Arbeitgeber stellt sie in der Regel bis Ende Februar bereit.', 'a'],
            ['Belege bei uns abgeben', '', [2, 3], 'Unser Vorschlag: im März oder April. Dann ist die Erklärung vor dem Sommer fertig.', 'k'],
            ['Abgabe ohne Steuerberater', '31.', [6], 'In der Regel bis 31. Juli des Folgejahres, wenn Sie zur Abgabe verpflichtet sind.', 'a'],
            ['Abgabe über die Kanzlei', '28.', [1], 'In der Regel bis Ende Februar des übernächsten Jahres.', 'a']
        ],
        selbst: [
            ['Umsatzsteuer-Voranmeldung', '10.', Q_UST, 'In der Regel vierteljährlich bis zum 10. nach Quartalsende, bei höheren Beträgen monatlich.', 'a'],
            ['Einkommensteuer-Vorauszahlung', '10.', Q_EST, 'In der Regel am 10. März, Juni, September und Dezember.', 'z'],
            ['Gewerbesteuer-Vorauszahlung', '15.', Q_GEW, 'Nur für Gewerbetreibende, in der Regel am 15. Februar, Mai, August und November.', 'z'],
            ['Jahreserklärungen über die Kanzlei', '28.', [1], 'In der Regel bis Ende Februar des übernächsten Jahres. Ohne Steuerberater in der Regel bis 31. Juli des Folgejahres.', 'a']
        ],
        gmbh: [
            ['Umsatzsteuer-Voranmeldung', '10.', ALLE, 'In der Regel monatlich bis zum 10. des Folgemonats, mit Dauerfristverlängerung einen Monat später.', 'a'],
            ['Lohnsteuer-Anmeldung', '10.', ALLE, 'In der Regel monatlich bis zum 10. des Folgemonats.', 'a'],
            ['Körperschaftsteuer-Vorauszahlung', '10.', Q_EST, 'In der Regel am 10. März, Juni, September und Dezember.', 'z'],
            ['Gewerbesteuer-Vorauszahlung', '15.', Q_GEW, 'In der Regel am 15. Februar, Mai, August und November.', 'z'],
            ['Jahresabschluss aufstellen', '30.', [5], 'Kleine Gesellschaften in der Regel innerhalb von sechs Monaten nach Ende des Geschäftsjahres.', 'a'],
            ['Offenlegung', '31.', [11], 'In der Regel bis zum Ende des folgenden Geschäftsjahres.', 'a']
        ],
        vermieter: [
            ['Grundsteuer', '15.', Q_GEW, 'In der Regel vierteljährlich am 15. Februar, Mai, August und November.', 'z'],
            ['Einkommensteuer-Vorauszahlung', '10.', Q_EST, 'Falls das Finanzamt sie festgesetzt hat, in der Regel am 10. März, Juni, September und Dezember.', 'z'],
            ['Nebenkostenabrechnung an die Mieter', '31.', [11], 'In der Regel spätestens zwölf Monate nach Ende des Abrechnungszeitraums.', 'a'],
            ['Erklärung mit Anlage V über die Kanzlei', '28.', [1], 'In der Regel bis Ende Februar des übernächsten Jahres.', 'a']
        ]
    };
    var ART_TEXT = { a: 'abgeben', z: 'zahlen', k: 'Vorschlag' };

    // ---------- Muster-Hinweis, Demo-Verweise, Formular ----------
    var hinweis = $('#muster-hinweis');
    function blinke() { if (!hinweis) return; hinweis.classList.remove('blinkt'); void hinweis.offsetWidth; hinweis.classList.add('blinkt'); }
    $$('[data-demo]').forEach(function (a) { a.addEventListener('click', blinke); });
    var form = $('#anfrage'), ok = $('#anfrage-ok');
    if (form) form.addEventListener('submit', function (e) { e.preventDefault(); ok.hidden = false; blinke(); });
    var probe = $('#probe');
    if (probe) probe.addEventListener('click', function () { $('#probe-ok').hidden = false; blinke(); });

    // ---------- Zustand ----------
    var typ = 'selbst', gewaehlt = -1, schwebt = -1;
    var buehne = $('#buehne'), laufEl = $('#lauf'), canvas = $('#szene'), flaeche = $('#flaeche');
    // Fotos derselben Szene: 0 Haufen, 1 halb sortiert, 2 aufgeräumt, 3 Regal leer, 4 graue Ordner
    var BREIT = 2000, HOCH = 1131;
    var serie = (window.Fotoserie && canvas) ? window.Fotoserie.starte(canvas, {
        namen: ['voll', 'halb', 'auf', 'leer', 'grau'].map(function (n) { return 'bilder/tisch-' + n; }), klein: 1000, b: BREIT, h: HOCH, neu: function () { fordere(); }
    }) : null;
    if (!serie) root.classList.add('ohne-bild');
    // Ordnerrücken im Foto: linke und rechte Kante, dazu oben und unten (Anteile am Bild)
    var KANTE = [[0.6395, 0.6915], [0.6945, 0.7475], [0.7495, 0.805], [0.807, 0.861], [0.8635, 0.9205], [0.9225, 0.9845]], OBEN = 0.153, UNTEN = 0.468;
    var FACH = [0.634, 0.135, 0.988, 0.4675];
    var typKnoepfe = $$('[data-typ]'), ordnerKnoepfe = $$('#ordner-wahl button'), stand = $('#stand'), schild = $('#schild'), fTyp = $('#f-typ');
    var akte = $('#akte'), q = 0, schritt = -2, schmal = false;

    function feld(w) { return [w, w, w, w, w, w]; }
    var ziel = { b: feld(0), akt: feld(0), zug: feld(0), q: 0, fx: 0.5, fy: 0.35, zoom: 1 };
    var ist = { b: feld(0), akt: feld(0), zug: feld(0), q: 0, fx: 0.5, fy: 0.35, zoom: 1 };
    var sichtbar = true, laeuft = false, zuletzt = 0, erstes = true;

    function aktiv(i) { return TYPEN[typ].ordner.indexOf(i) >= 0; }

    // ---------- Kalender ----------
    var kalender = $('#kalender');
    function maleKalender() {
        if (!kalender) return;
        var jetzt = new Date().getMonth(), kopf = neu('div', 'kal-kopf'), i;
        kalender.textContent = '';
        kopf.setAttribute('role', 'row');
        var leer = neu('span', 'kal-leer', 'Termin für ' + TYPEN[typ].name); leer.setAttribute('role', 'columnheader'); kopf.appendChild(leer);
        for (i = 0; i < 12; i++) {
            var m = neu('span', i === jetzt ? 'jetzt' : '', MONATE[i]); m.setAttribute('role', 'columnheader'); m.setAttribute('aria-label', MONATE_LANG[i] + (i === jetzt ? ' (aktueller Monat)' : '')); kopf.appendChild(m);
        }
        kalender.appendChild(kopf);
        TERMINE[typ].forEach(function (t) {
            var z = neu('div', 'kal-zeile'), n = neu('div', 'kal-name'); z.setAttribute('role', 'row'); n.setAttribute('role', 'rowheader');
            n.appendChild(neu('b', '', t[0])); n.appendChild(neu('small', '', t[3])); z.appendChild(n);
            for (var k = 0; k < 12; k++) {
                var da = t[2].indexOf(k) >= 0, c = neu('span', (da ? 'voll ' + t[4] : '') + (k === jetzt ? ' jetzt' : '')); c.setAttribute('role', 'cell');
                if (da) { c.appendChild(neu('em', '', t[1])); c.appendChild(neu('span', 'vh', ' ' + MONATE_LANG[k] + ', ' + ART_TEXT[t[4]])); }
                z.appendChild(c);
            }
            kalender.appendChild(z);
        });
    }

    // ---------- Mandantentyp ----------
    function setzeTyp(neuTyp, springen) {
        if (!TYPEN[neuTyp]) return;
        typ = neuTyp;
        typKnoepfe.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-typ') === typ ? 'true' : 'false'); });
        if (fTyp) fTyp.value = typ;
        $$('#preise tbody').forEach(function (tb) { tb.classList.toggle('an', tb.getAttribute('data-gruppe') === typ); });
        ordnerKnoepfe.forEach(function (b, i) { b.classList.toggle('leer', !aktiv(i)); b.setAttribute('aria-label', NAMEN[i] + (aktiv(i) ? '' : ', bleibt leer')); });
        maleKalender();
        schritt = -2;
        if (gewaehlt >= 0) zeigeAkte();
        messen(); fordere();
        if (springen) { var o = $('#ordnen'); if (o) window.scrollTo({ top: o.getBoundingClientRect().top + window.pageYOffset - 40, behavior: ruhig ? 'auto' : 'smooth' }); }
    }
    typKnoepfe.forEach(function (b) { b.addEventListener('click', function () { setzeTyp(b.getAttribute('data-typ'), b.hasAttribute('data-sprung')); }); });
    if (fTyp) fTyp.addEventListener('change', function () { setzeTyp(fTyp.value, false); });

    // ---------- Ordner herausziehen ----------
    function zeigeAkte() {
        var i = gewaehlt, d = AKTEN[i][typ], farbe = $('#akte-farbe'), voll = $('#akte-voll'), leer = $('#akte-leer');
        $('#akte-name').textContent = 'Ordner ' + NAMEN[i];
        farbe.className = typeof d === 'string' ? 'grau' : 'o' + i;
        if (typeof d === 'string') { voll.hidden = true; leer.hidden = false; leer.textContent = d; }
        else {
            voll.hidden = false; leer.hidden = true;
            var ul = $('#akte-rein'); ul.textContent = '';
            d[0].forEach(function (t) { ul.appendChild(neu('li', '', t)); });
            $('#akte-wir').textContent = d[1];
        }
        akte.hidden = false;
    }
    function waehle(i) {
        gewaehlt = (i === gewaehlt) ? -1 : i;
        ordnerKnoepfe.forEach(function (b, j) { b.setAttribute('aria-pressed', j === gewaehlt ? 'true' : 'false'); });
        if (gewaehlt >= 0) zeigeAkte(); else akte.hidden = true;
        messen(); fordere();
    }
    ordnerKnoepfe.forEach(function (b, i) { b.addEventListener('click', function () { waehle(i); }); });
    $('#akte-zu').addEventListener('click', function () { if (gewaehlt >= 0) { var b = ordnerKnoepfe[gewaehlt]; waehle(gewaehlt); if (b) b.focus(); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && gewaehlt >= 0) waehle(gewaehlt); });

    // ---------- Scrollen: wie weit ist der Haufen sortiert? ----------
    function messen() {
        var r = laufEl.getBoundingClientRect(), i;
        var weg = Math.max(1, r.height - buehne.offsetHeight), top0 = parseFloat(getComputedStyle(buehne).top) || 0;
        q = klemme((klemme((top0 - r.top) / weg, 0, 1) - 0.02) / 0.9, 0, 1);
        schmal = flaeche.clientWidth < 700;
        var liste = TYPEN[typ].ordner, n = liste.length;
        for (i = 0; i < 6; i++) {
            var k = liste.indexOf(i);
            ziel.akt[i] = k >= 0 ? 1 : 0;
            ziel.b[i] = k < 0 ? 0 : (i === gewaehlt ? 1 : klemme(q * n - k, 0, 1));
            ziel.zug[i] = i === gewaehlt ? 1 : 0;
        }
        // Blickfeld: am Rechner die ganze Szene, am Handy wandert der Blick vom Haufen zum Regal
        ziel.q = q;
        if (schmal) { ziel.fx = gewaehlt >= 0 ? 0.81 : 0.2 + 0.61 * q; ziel.fy = gewaehlt >= 0 ? 0 : 0.5; ziel.zoom = 1; }
        else { ziel.fx = gewaehlt >= 0 ? 0.8 : 0.5; ziel.fy = gewaehlt >= 0 ? 0.3 : 0.36; ziel.zoom = gewaehlt >= 0 ? 1.12 : 1; }
        // Stand als Satz
        var neuS = q <= 0 ? -1 : q >= 1 ? n : Math.min(n - 1, Math.floor(q * n));
        if (neuS !== schritt) {
            schritt = neuS;
            var dran = schritt >= 0 && schritt < n ? liste[schritt] : -1;
            stand.textContent = schritt < 0 ? 'Der Schuhkarton, bevor wir anfangen. Für ' + TYPEN[typ].name + ' werden daraus ' + n + ' Ordner.'
                : schritt >= n ? 'Fertig sortiert: ' + n + ' Ordner stehen im Regal. Klicken Sie einen an.'
                    : 'Ordner ' + (schritt + 1) + ' von ' + n + ': ' + NAMEN[dran] + '. ' + AKTEN[dran][typ][0][0] + ' und mehr.';
            ordnerKnoepfe.forEach(function (b, j) { b.classList.toggle('dran', j === dran); });
        }
    }

    // ---------- Ordner im Foto ----------
    function rahmen(i) {
        var a = serie.projiziere([KANTE[i][0], OBEN]), b = serie.projiziere([KANTE[i][1], UNTEN]), z = 1 + 0.13 * ist.zug[i], m = (a[0] + b[0]) / 2;
        return [m - (b[0] - a[0]) / 2 * z, b[1] - (b[1] - a[1]) * z, m + (b[0] - a[0]) / 2 * z, b[1] + 5 * ist.zug[i]];
    }
    function triff(x, y) {
        for (var i = 0; i < 6; i++) { var r = rahmen(i); if (x >= r[0] - 3 && x <= r[2] + 3 && y >= r[1] - 4 && y <= r[3] + 6) return i; }
        return -1;
    }
    function ausschnitt(c, img, u0, v0, u1, v1, r) {
        c.drawImage(img, u0 * img.naturalWidth, v0 * img.naturalHeight, (u1 - u0) * img.naturalWidth, (v1 - v0) * img.naturalHeight, r[0], r[1], r[2] - r[0], r[3] - r[1]);
    }
    function maleOrdner(i, c) {
        var r = rahmen(i), b = r[2] - r[0], h = r[3] - r[1];
        function blatt(img, a) {
            if (a < 0.01 || !img.fertig) return;
            c.save(); c.globalAlpha = a;
            if (ist.zug[i] > 0.01) { c.shadowColor = 'rgba(4,10,24,' + (0.7 * ist.zug[i]).toFixed(2) + ')'; c.shadowBlur = 26; c.shadowOffsetY = 6; }
            ausschnitt(c, img, KANTE[i][0], OBEN, KANTE[i][1], UNTEN, r);
            c.restore();
        }
        var farbig = ist.b[i] * ist.akt[i], grau = 1 - ist.akt[i];
        blatt(serie.lade(4), grau); blatt(serie.lade(0), farbig);
        // Beschriftung auf dem weißen Rückenschild
        var a = Math.max(farbig, grau);
        if (a < 0.05) return;
        var g = Math.min(b * 0.34, h * 0.076);
        c.save();
        c.globalAlpha = a * (grau > 0.5 ? 0.6 : 0.92);
        c.translate(r[0] + b * 0.48, r[1] + h * 0.36); c.rotate(-Math.PI / 2);
        c.font = '600 ' + g.toFixed(1) + 'px Archivo, sans-serif'; c.fillStyle = '#16233f'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(NAMEN[i], 0, 0, h * 0.52);
        c.restore();
    }

    // ---------- Schild über dem Ordner, auf den die Maus zeigt ----------
    function beschrifte() {
        var i = schwebt >= 0 ? schwebt : gewaehlt, r = i >= 0 ? rahmen(i) : null;
        if (!r) { schild.style.opacity = '0'; return; }
        schild.textContent = NAMEN[i] + (aktiv(i) ? '' : ' · bleibt leer');
        var x = klemme((r[0] + r[2]) / 2 - schild.offsetWidth / 2, 4, flaeche.clientWidth - schild.offsetWidth - 4);
        schild.style.transform = 'translate(' + x.toFixed(1) + 'px,' + Math.max(4, r[1] - schild.offsetHeight - 10).toFixed(1) + 'px)';
        schild.style.opacity = '1';
    }

    // ---------- Bild für Bild ----------
    function hin(a, b, k, tempo, dt) {
        // weiches Nachziehen, aber nie schneller als "tempo" je Sekunde: so fliegen Blätter auch nach einem Sprung sichtbar
        var d = (b - a) * k, grenze = tempo * dt / 1000;
        if (d > grenze) d = grenze; else if (d < -grenze) d = -grenze;
        return Math.abs(b - a) < 0.0008 ? b : a + d;
    }
    function bild(t) {
        laeuft = false;
        if (!serie || !sichtbar) { zuletzt = 0; return; }
        var dt = Math.min(120, zuletzt ? t - zuletzt : 16); zuletzt = t;
        var sofort = ruhig || erstes, k = sofort ? 1 : 1 - Math.exp(-dt / 140), kk = sofort ? 1 : 1 - Math.exp(-dt / 260), offen = false, i;
        erstes = false;
        for (i = 0; i < 6; i++) {
            ist.b[i] = sofort ? ziel.b[i] : hin(ist.b[i], ziel.b[i], k, 0.75, dt);
            ist.akt[i] = sofort ? ziel.akt[i] : hin(ist.akt[i], ziel.akt[i], k, 2.4, dt);
            ist.zug[i] = sofort ? ziel.zug[i] : hin(ist.zug[i], ziel.zug[i] * (Math.abs(ist.b[i] - ziel.b[i]) < 0.05 ? 1 : 0), k, 4, dt);
            if (ist.b[i] !== ziel.b[i] || ist.akt[i] !== ziel.akt[i] || ist.zug[i] !== ziel.zug[i]) offen = true;
        }
        ['q', 'fx', 'fy', 'zoom'].forEach(function (n) { ist[n] = sofort ? ziel[n] : hin(ist[n], ziel[n], kk, 3, dt); if (ist[n] !== ziel[n]) offen = true; });
        // Schreibtisch: Haufen, halb sortiert, aufgeräumt. Darüber das leere Fach und die Ordner.
        var s = klemme(ist.q, 0, 1) * 2, w = function (x) { x = klemme((x - 0.2) / 0.6, 0, 1); return x * x * (3 - 2 * x); };
        serie.zeichne(s <= 1 ? [[0, 1], [1, w(s)]] : [[1, 1], [2, w(s - 1)]], ist);
        if (serie.lade(3).fertig) {
            var c = serie.ctx, f0 = serie.projiziere([FACH[0], FACH[1]]), f1 = serie.projiziere([FACH[2], FACH[3]]);
            ausschnitt(c, serie.lade(3), FACH[0], FACH[1], FACH[2], FACH[3], [f0[0], f0[1], f1[0], f1[1]]);
            for (i = 0; i < 6; i++) if (i !== gewaehlt) maleOrdner(i, c);
            if (gewaehlt >= 0) maleOrdner(gewaehlt, c);
        }
        serie.lade(1); serie.lade(2);
        beschrifte();
        if (offen) fordere(); else zuletzt = 0;
    }
    function fordere() { if (serie && !laeuft) { laeuft = true; window.requestAnimationFrame(bild); } }
    function beiScroll() { messen(); fordere(); }

    // ---------- Klick zieht einen Ordner heraus ----------
    if (serie) {
        var unter = function (e) { var r = canvas.getBoundingClientRect(); return triff(e.clientX - r.left, e.clientY - r.top); };
        canvas.addEventListener('pointermove', function (e) {
            if (e.pointerType !== 'mouse') return;
            var i = unter(e);
            if (i !== schwebt) { schwebt = i; canvas.classList.toggle('zeigt', i >= 0); beschrifte(); }
        });
        canvas.addEventListener('click', function (e) { var i = unter(e); if (i >= 0) waehle(i); else if (gewaehlt >= 0) waehle(gewaehlt); });
        canvas.addEventListener('pointerleave', function () { if (schwebt >= 0) { schwebt = -1; canvas.classList.remove('zeigt'); beschrifte(); } });
        if (document.fonts && document.fonts.load) document.fonts.load('600 20px Archivo').then(fordere, function () { /* Ersatzschrift */ });

        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (e) { sichtbar = e[0].isIntersecting; if (sichtbar) fordere(); }).observe(flaeche);
        }
        if ('ResizeObserver' in window) new ResizeObserver(function () { messen(); fordere(); }).observe(flaeche);
        document.addEventListener('visibilitychange', function () { if (!document.hidden) fordere(); });
    }

    window.addEventListener('scroll', beiScroll, { passive: true });
    window.addEventListener('resize', beiScroll, { passive: true });
    window.addEventListener('load', beiScroll);
    setzeTyp(typ, false);
})();
