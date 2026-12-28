// Kehlbalken, Musterseite von MW Webdesign. Eigener Code, keine Bibliotheken.
(function () {
    'use strict';
    var wurzel = document.documentElement;
    // Ohne Bewegung: Systemeinstellung "prefers-reduced-motion: reduce" oder der Schalter ?ruhig=1
    var ruhig = /[?&]ruhig=1(&|$)/.test(location.search) || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!ruhig) wurzel.classList.add('lebt');

    function start() {
        var kopf = document.getElementById('kopf');
        var bahn = document.getElementById('bahn');
        var buehne = document.getElementById('buehne');
        var teile = [].slice.call(document.querySelectorAll('#zeichnung [data-s]'));
        var schritte = [].slice.call(document.querySelectorAll('#schritte .schritt'));
        var fotos = [].slice.call(document.querySelectorAll('#fotos figure'));
        var lauf = [].slice.call(document.querySelectorAll('.lauf span'));
        var zurueck = document.getElementById('zurueck');
        var weiter = document.getElementById('weiter');
        var tiefen = [].slice.call(document.querySelectorAll('[data-tiefe]'));
        var ANZAHL = schritte.length;
        var stand = -2;

        // Jedes Holz bekommt eine kleine Verzögerung, damit die Balken eines Schritts nacheinander wachsen.
        var zaehler = {};
        teile.forEach(function (t) {
            if (!t.classList.contains('b')) return;
            var s = t.getAttribute('data-s');
            zaehler[s] = (zaehler[s] || 0) + 1;
            t.style.setProperty('--v', ((zaehler[s] - 1) * (s === '5' ? 0.035 : 0.05)).toFixed(3) + 's');
        });

        function zeige(s) {
            if (s === stand) return;
            stand = s;
            var sichtbar = Math.max(s, 0);
            teile.forEach(function (t) {
                var n = +t.getAttribute('data-s');
                t.classList.toggle('an', n <= s + 1);
                t.classList.toggle('jetzt', n === s + 1);
            });
            schritte.forEach(function (li, i) { li.classList.toggle('aktiv', i === sichtbar); });
            var bild = fotos[0];
            fotos.forEach(function (f) { if (+f.getAttribute('data-ab') <= sichtbar + 1) bild = f; });
            fotos.forEach(function (f) { f.classList.toggle('zeigt', f === bild); });
            lauf.forEach(function (l, i) { l.classList.toggle('voll', i < sichtbar); l.classList.toggle('jetzt', i === sichtbar && s >= 0); });
            if (zurueck) zurueck.disabled = sichtbar === 0;
            if (weiter) weiter.disabled = sichtbar === ANZAHL - 1 && s >= 0;
        }

        function masse() {
            var oben = bahn.getBoundingClientRect().top + window.pageYOffset - kopf.offsetHeight;
            return { oben: oben, weg: Math.max(1, bahn.offsetHeight - buehne.offsetHeight) };
        }

        function gehe(i) {
            i = Math.max(0, Math.min(ANZAHL - 1, i));
            var m = masse();
            window.scrollTo(0, Math.round(m.oben + (i + 0.5) / ANZAHL * m.weg));
        }

        function lies() {
            var y = window.pageYOffset;
            kopf.classList.toggle('fest', y > 24);
            if (ruhig) return;
            var h = window.innerHeight;
            var m = masse();
            var p = (y - m.oben) / m.weg;
            // Der erste Schritt beginnt, sobald die Bühne gut zur Hälfte im Bild steht.
            zeige(y < m.oben - h * 0.45 ? -1 : Math.max(0, Math.min(ANZAHL - 1, Math.floor(p * ANZAHL))));
            tiefen.forEach(function (el) {
                var r = el.getBoundingClientRect();
                if (r.bottom < -80 || r.top > h + 80) return;
                var lage = (r.top + r.height / 2 - h / 2) / h;
                el.style.setProperty('--zug', (-lage * +el.getAttribute('data-tiefe')).toFixed(1) + 'px');
            });
        }

        var wartet = false;
        function beiBewegung() {
            if (wartet) return;
            wartet = true;
            window.requestAnimationFrame(function () { wartet = false; lies(); });
        }
        window.addEventListener('scroll', beiBewegung, { passive: true });
        window.addEventListener('resize', beiBewegung);
        lies();

        if (!ruhig) {
            zurueck.addEventListener('click', function () { gehe(Math.max(stand, 0) - 1); });
            weiter.addEventListener('click', function () { gehe(stand + 1); });
            buehne.addEventListener('keydown', function (e) {
                if (e.key === 'ArrowRight') { e.preventDefault(); gehe(stand + 1); }
                if (e.key === 'ArrowLeft') { e.preventDefault(); gehe(Math.max(stand, 0) - 1); }
            });

            // Bilder decken sich beim Hereinscrollen auf.
            var auf = [].slice.call(document.querySelectorAll('.auf'));
            if ('IntersectionObserver' in window) {
                var waechter = new IntersectionObserver(function (liste) {
                    liste.forEach(function (e) {
                        if (e.isIntersecting) { e.target.querySelector('.auf').classList.add('da'); waechter.unobserve(e.target); }
                    });
                }, { threshold: 0.22 });
                // Beobachtet wird der Rahmen außen, weil die Maske das Bild selbst zunächst ganz verdeckt.
                auf.forEach(function (el) { waechter.observe(el.parentNode); });
            } else {
                auf.forEach(function (el) { el.classList.add('da'); });
            }
        }

        // Formular: nichts wird gesendet, die Seite zeigt nur eine Bestätigung.
        var form = document.getElementById('anfrage');
        var danke = document.getElementById('danke');
        var fehler = document.getElementById('fehler');
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var leer = [].slice.call(form.querySelectorAll('[required]')).filter(function (f) { return !f.value.trim(); });
            fehler.hidden = leer.length === 0;
            danke.hidden = leer.length > 0;
            if (leer.length) { leer[0].focus(); return; }
            danke.focus();
        });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
})();
