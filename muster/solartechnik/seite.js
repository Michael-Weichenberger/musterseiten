/* Musterseite Tagbogen Solartechnik: Sonnenregler, Dachrechner, Formular. Ohne Bibliothek, ohne Verbindung nach außen. */
(function () {
    'use strict';
    var $ = function (s) { return document.querySelector(s); };
    var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches || /ruhig=1/.test(location.search);
    var zahl = function (n, k) { return n.toLocaleString('de-DE', { minimumFractionDigits: k || 0, maximumFractionDigits: k || 0 }); };
    var misch = function (a, b, x) { return Math.max(0, Math.min(1, (x - a) / (b - a))); };

    /* Beispieltag im Juni, 7 kWp, Speicher 8 kWh. Alles Musterwerte. */
    function dachKw(m) { var x = misch(320, 1280, m); return x <= 0 || x >= 1 ? 0 : 5.7 * Math.pow(Math.sin(Math.PI * x), 1.6); }
    function hausKw(m) { var g = function (c, b, h) { return h * Math.exp(-Math.pow((m - c) / b, 2)); }; return 0.3 + g(420, 45, 1.1) + g(750, 55, 0.9) + g(1155, 75, 1.8) + g(1260, 70, 0.5); }
    var akku = (function () { var v = 1.6, l = []; for (var m = 0; m <= 1440; m += 5) { l.push(v / 8); v = Math.max(0.4, Math.min(8, v + Math.max(-3, Math.min(3, dachKw(m) - hausKw(m))) * 5 / 60)); } return l; })();
    function satz(m, d, h, a) {
        if (d < 0.05) return m < 700 ? 'Es ist noch dunkel. Kühlschrank und Heizung laufen aus dem Speicher.' : 'Die Sonne ist weg. Licht und Fernseher laufen aus dem Speicher.';
        if (d < h) return m < 700 ? 'Beim Frühstück hilft der Speicher noch mit.' : 'Beim Kochen kommt ein Teil aus dem Speicher.';
        if (a < 0.98) return 'Das Dach versorgt das Haus. Was übrig ist, lädt den Speicher.';
        return 'Der Speicher ist voll. Der Rest lädt das Auto oder geht ins Netz.';
    }

    var tag = $('.tag'), regler = $('#zeit'), sonne = $('#sonne'), bild = {};
    document.querySelectorAll('[data-bild]').forEach(function (p) { bild[p.dataset.bild] = p; });
    function zeige(m) {
        var o = { morgen: 1, mittag: misch(400, 600, m), abend: misch(1050, 1215, m), nacht: Math.max(1 - misch(300, 385, m), misch(1245, 1335, m)) };
        for (var k in o) bild[k].style.opacity = o[k];
        tag.dataset.zeit = o.nacht > 0.45 ? 'nacht' : o.abend > 0.5 ? 'abend' : m < 480 ? 'morgen' : 'mittag';
        var x = misch(330, 1270, m), hoch = Math.sin(Math.PI * x), schmal = innerWidth <= 760;
        sonne.style.transform = 'translate(' + (tag.clientWidth * (0.03 + 0.8 * x)).toFixed(1) + 'px,' + (sonne.parentNode.clientHeight * ((schmal ? 0.74 : 0.7) - (schmal ? 0.2 : 0.58) * hoch)).toFixed(1) + 'px)';
        sonne.style.opacity = Math.min(misch(320, 380, m), 1 - misch(1090, 1190, m));
        var uhr = ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + Math.round(m % 60)).slice(-2), d = dachKw(m), h = hausKw(m), a = akku[Math.round(m / 5)];
        $('#uhr').textContent = uhr; regler.setAttribute('aria-valuetext', uhr + ' Uhr');
        $('#w-dach').textContent = zahl(d, 1); $('#w-haus').textContent = zahl(h, 1); $('#w-akku').textContent = zahl(a * 100);
        var s = satz(m, d, h, a), e = $('#satz'); if (e.textContent !== s) e.textContent = s;
    }
    var fahrt = 0;
    regler.addEventListener('input', function () { cancelAnimationFrame(fahrt); zeige(+regler.value); });
    var messen = function () { tag.style.setProperty('--pult', $('.pult').offsetHeight + 'px'); zeige(+regler.value); };
    addEventListener('resize', messen); messen();
    /* Beim Öffnen geht die Sonne einmal auf, danach gehört der Regler dem Besucher. */
    if (!ruhig && scrollY < 50) {
        var bereit = Promise.all(['morgen', 'mittag'].map(function (k) { return bild[k].querySelector('img').decode().catch(function () {}); }));
        bereit.then(function () {
            var t0 = 0, von = 350, bis = 780;
            fahrt = requestAnimationFrame(function lauf(t) {
                t0 = t0 || t; var x = Math.min(1, (t - t0) / 3600), w = 1 - Math.pow(1 - x, 3), m = Math.round((von + (bis - von) * w) / 5) * 5;
                regler.value = m; zeige(von + (bis - von) * w); if (x < 1) fahrt = requestAnimationFrame(lauf); else zeige(bis);
            });
        });
        ['pointerdown', 'keydown'].forEach(function (n) { regler.addEventListener(n, function () { cancelAnimationFrame(fahrt); }); });
    }

    /* Dachrechner */
    var form = $('#rechner-form'), dach = $('#dach'), felder = [], letzte;
    for (var i = 0; i < 65; i++) { var f = document.createElement('i'); dach.appendChild(f); felder.push(f); }
    /* Module in gleich langen Reihen, mittig auf dem Dach */
    function belege(n) {
        var reihen = Math.min(5, Math.ceil(n / 9)), z0 = Math.floor((5 - reihen) / 2), an = {};
        for (var z = 0, rest = n; z < reihen; z++) { var k = Math.ceil(rest / (reihen - z)), s0 = Math.floor((13 - k) / 2); rest -= k; for (var s = 0; s < k; s++) an[(z0 + z) * 13 + s0 + s] = 1; }
        felder.forEach(function (f, i) { f.classList.toggle('an', !!an[i]); });
    }
    function rechne() {
        var e = { flaeche: +form.flaeche.value, verbrauch: +form.verbrauch.value, faktor: +form.faktor.value, speicher: form.speicher.checked }, r = window.TagbogenRechner.berechne(e);
        $('#o-flaeche').textContent = e.flaeche + ' m²'; $('#o-verbrauch').textContent = zahl(e.verbrauch) + ' kWh';
        belege(r.module);
        $('#dach-text').textContent = r.module + ' Module, ' + zahl(r.kwp, 1) + ' kWp';
        $('#e-ersparnis').textContent = zahl(Math.round(r.ersparnis / 10) * 10); $('#e-preis').textContent = zahl(Math.round(r.preis / 100) * 100);
        $('#e-jahre').textContent = zahl(Math.round(r.jahre)); $('#e-ertrag').textContent = zahl(Math.round(r.ertrag / 10) * 10); $('#e-autark').textContent = zahl(r.autarkie * 100);
        letzte = r.module + ' Module auf ' + e.flaeche + ' m², ' + (e.speicher ? 'mit' : 'ohne') + ' Speicher, ' + zahl(e.verbrauch) + ' kWh Verbrauch';
    }
    form.addEventListener('input', rechne); form.addEventListener('submit', function (e) { e.preventDefault(); }); rechne();
    $('#uebernehmen').addEventListener('click', function () { var w = $('#k-werte'); w.textContent = 'Aus dem Rechner: ' + letzte; w.hidden = false; });

    var anfrage = $('#anfrage-form');
    anfrage.addEventListener('submit', function (e) { e.preventDefault(); if (!anfrage.reportValidity()) return; var ok = $('#anfrage-ok'); ok.hidden = false; ok.focus(); });
    var knopf = $('#menue-knopf'), menue = $('#menue');
    knopf.addEventListener('click', function () { knopf.setAttribute('aria-expanded', String(menue.classList.toggle('offen'))); });
    menue.addEventListener('click', function () { menue.classList.remove('offen'); knopf.setAttribute('aria-expanded', 'false'); });
})();
