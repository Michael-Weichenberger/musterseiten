/* Linksausleger, Musterseite von MW Webdesign.
   Schlagschule: fünf Nummern, ein Boxer, eine Runde auf Zeit. */
(function () {
    'use strict';
    var root = document.documentElement;
    var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]ruhig=1/.test(location.search);
    root.classList.add('js'); if (ruhig) root.classList.add('ruhig');
    function $(s, el) { return (el || document).querySelector(s); }
    function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
    var hinweis = $('#muster-hinweis');
    function blinke() { hinweis.classList.remove('blinkt'); void hinweis.offsetWidth; hinweis.classList.add('blinkt'); }
    $$('[data-demo]').forEach(function (a) { a.addEventListener('click', blinke); });

    // ---------- Zeilen schlagen ein, Bilder kommen im harten Schnitt ----------
    if (!ruhig && 'IntersectionObserver' in window) {
        var seher = new IntersectionObserver(function (e) {
            e.forEach(function (x) {
                if (!x.isIntersecting) return;
                seher.unobserve(x.target); x.target.classList.remove('wartet'); x.target.classList.add('sitzt');
            });
        }, { threshold: 0.15 });
        $$('h2, .ablauf img, .preise img, .ecke img').forEach(function (el) {
            if (el.getBoundingClientRect().top < window.innerHeight) return;
            el.classList.add('wartet'); seher.observe(el);
        });
    }

    // ---------- Schlagschule ----------
    var NAMEN = ['Deckung', 'Jab', 'Gerade', 'Haken', 'Aufwärtshaken', 'Abducken'];
    var KOMBIS = [[1, 1, 2], [1, 2], [1, 2, 3], [2, 3, 2], [1, 2, 5, 2], [3, 2, 3], [1, 4, 3], [5, 4, 3], [1, 2, 3, 2], [1, 5, 2, 3]];
    var schule = $('#schlagschule'), figur = $('#figur'), ruf = $('#ruf'), stellungen = $$('.stellung'), texte = $$('[data-text]'), knoepfe = $$('#tasten button');
    var folge = $('#folge'), ansage = $('#ansage'), zeitFeld = $('#zeit'), trefferFeld = $('#treffer'), start = $('#start'), vor = $('#vormachen');
    var zurueck = 0, laeuft = false, ende = 0, uhr = 0, treffer = 0, kombi = null, stelle = 0, letzte = -1, vorfuehrung = [];

    function stellung(n) {
        stellungen.forEach(function (b, i) { b.classList.toggle('an', i === n); if (i === n) b.removeAttribute('aria-hidden'); else b.setAttribute('aria-hidden', 'true'); });
    }
    function erklaere(n) {
        $('#schlag-name').textContent = NAMEN[n];
        texte.forEach(function (p) { p.hidden = +p.getAttribute('data-text') !== n; });
    }
    function schlage(n) {
        window.clearTimeout(zurueck);
        stellung(n);
        ruf.textContent = n; ruf.classList.toggle('hell', n % 2 === 0);
        figur.classList.remove('stoss'); schule.classList.remove('getroffen'); void figur.offsetWidth; figur.classList.add('stoss');
        knoepfe.forEach(function (b) { b.classList.toggle('gedrueckt', +b.getAttribute('data-schlag') === n); });
        zurueck = window.setTimeout(function () {
            stellung(0); ruf.textContent = ''; knoepfe.forEach(function (b) { b.classList.remove('gedrueckt'); });
        }, laeuft ? 360 : 900);
    }
    function zeigeFolge() {
        folge.textContent = '';
        kombi.forEach(function (n, i) { var el = document.createElement('i'); el.textContent = n; if (i < stelle) el.className = 'da'; folge.appendChild(el); });
    }
    function neueKombi() {
        var i; do { i = Math.floor(Math.random() * KOMBIS.length); } while (i === letzte);
        letzte = i; kombi = KOMBIS[i]; stelle = 0; zeigeFolge();
    }
    function stoppe() { vorfuehrung.forEach(window.clearTimeout); vorfuehrung = []; }
    function druecke(n) {
        stoppe(); schlage(n);
        if (!laeuft) { schule.classList.remove('spielt'); erklaere(n); return; }
        if (n === kombi[stelle]) {
            stelle++; treffer++; trefferFeld.textContent = treffer; zeigeFolge();
            schule.classList.add('getroffen'); if (navigator.vibrate && !ruhig) navigator.vibrate(30);
            if (stelle === kombi.length) neueKombi();
        } else { stelle = 0; zeigeFolge(); }
    }
    function tick() {
        var rest = Math.max(0, Math.ceil((ende - Date.now()) / 1000));
        zeitFeld.textContent = '0:' + ('0' + rest).slice(-2);
        if (rest) return;
        window.clearInterval(uhr); laeuft = false;
        folge.hidden = true; ansage.hidden = false;
        ansage.textContent = treffer + ' Treffer in 30 Sekunden. ' + (treffer < 15 ? 'Guter Anfang. Samstag zeigen wir dir den Rest.' : treffer < 40 ? 'Das sitzt. Jetzt noch mit echten Handschuhen.' : 'Stark. Du kommst besser gleich in die Fortgeschrittenen.');
        start.textContent = 'Noch eine Runde'; vor.disabled = false; start.focus({ preventScroll: true });
    }
    function beginne() {
        stoppe(); laeuft = true; schule.classList.add('spielt');
        window.scrollTo({ top: schule.getBoundingClientRect().top + window.pageYOffset - $('.kopf').offsetHeight, behavior: ruhig ? 'auto' : 'smooth' });
         treffer = 0; trefferFeld.textContent = '0'; ende = Date.now() + 30000;
        ansage.hidden = true; folge.hidden = false; vor.disabled = true; start.textContent = 'Neu starten';
        neueKombi(); window.clearInterval(uhr); uhr = window.setInterval(tick, 200); tick();
    }
    function machVor() {
        stoppe(); schule.classList.remove('spielt');
        var i; do { i = Math.floor(Math.random() * KOMBIS.length); } while (i === letzte);
        letzte = i; var k = KOMBIS[i];
        ansage.textContent = k.map(function (n) { return NAMEN[n]; }).join(', ') + '. Im Training rufen wir: ' + k.join(', ') + '.';
        k.forEach(function (n, j) { vorfuehrung.push(window.setTimeout(function () { schlage(n); erklaere(n); }, 250 + j * 620)); });
    }
    knoepfe.forEach(function (b) {
        // beim Berühren schlagen, nicht erst beim Loslassen
        b.addEventListener('pointerdown', function (e) { if (e.button) return; b.dataset.zeiger = '1'; druecke(+b.getAttribute('data-schlag')); });
        b.addEventListener('click', function () { if (b.dataset.zeiger) { delete b.dataset.zeiger; return; } druecke(+b.getAttribute('data-schlag')); });
        b.addEventListener('pointercancel', function () { delete b.dataset.zeiger; });
    });
    start.addEventListener('click', beginne); vor.addEventListener('click', machVor);
    var schuleDa = false;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { schuleDa = e[0].isIntersecting; }, { threshold: 0.2 }).observe(figur);
    document.addEventListener('keydown', function (e) {
        if (!schuleDa || e.ctrlKey || e.metaKey || e.altKey || e.repeat || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
        if (e.key >= '1' && e.key <= '5') druecke(+e.key);
    });

    // ---------- Film ----------
    var film = $('#pratzen'), fk = $('#film-knopf'), angehalten = ruhig;
    function spiele() { var p = film.play(); if (p && p.catch) p.catch(function () { /* Standbild bleibt */ }); }
    fk.hidden = false; fk.textContent = ruhig ? 'Film abspielen' : 'Film anhalten';
    fk.addEventListener('click', function () { angehalten = !angehalten; if (angehalten) film.pause(); else spiele(); fk.textContent = angehalten ? 'Film abspielen' : 'Film anhalten'; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { if (e[0].isIntersecting && !angehalten) spiele(); else film.pause(); }, { threshold: 0.25 }).observe(film);

    // ---------- Wochenplan ----------
    var filter = $$('#filter button'), termine = $$('#woche li');
    filter.forEach(function (b) {
        b.addEventListener('click', function () {
            var art = b.getAttribute('data-art');
            filter.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
            termine.forEach(function (t) { var passt = t.getAttribute('data-art') === art; t.classList.toggle('ja', !!art && passt); t.classList.toggle('nein', !!art && !passt); });
        });
    });

    // ---------- Anmeldung ----------
    $('#formular').addEventListener('submit', function (e) {
        e.preventDefault();
        var n = $('#f-name').value.trim().slice(0, 40), ok = $('#formular-ok');
        ok.textContent = (n ? n + ', bis' : 'Bis') + ' Samstag um 10. Das ist eine Musterseite: Es wurde nichts gesendet.';
        ok.hidden = false; blinke();
    });
})();
