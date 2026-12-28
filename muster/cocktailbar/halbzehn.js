/* Halbzehn, Musterseite von MW Webdesign.
   Scrollen führt von der Gasse an die Theke und danach durch den Abend, die Uhr geht mit. */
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

    var hinweis = $('#muster-hinweis');
    function blinke() { hinweis.classList.remove('blinkt'); void hinweis.offsetWidth; hinweis.classList.add('blinkt'); }
    $$('[data-demo]').forEach(function (a) { a.addEventListener('click', blinke); });

    // ---------- Uhr ----------
    var striche = $('#striche'), i;
    for (i = 0; i < 12; i++) {
        var l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        l.setAttribute('x1', 100); l.setAttribute('x2', 100); l.setAttribute('y1', 12); l.setAttribute('y2', i % 3 ? 22 : 30);
        if (i % 3 === 0) l.setAttribute('class', 'dick');
        l.setAttribute('transform', 'rotate(' + i * 30 + ' 100 100)'); striche.appendChild(l);
    }
    function stelle(min) {
        $('#zeiger-h').setAttribute('transform', 'rotate(' + (min / 2 % 360).toFixed(2) + ' 100 100)');
        $('#zeiger-m').setAttribute('transform', 'rotate(' + (min * 6 % 360).toFixed(2) + ' 100 100)');
    }

    // ---------- Der Abend ----------
    var glaeser = $$('.glas'), knoepfe = $$('#zeiten-wahl button'), abend = $('#abend'), feld = $('#abend-feld'), N = glaeser.length, aktiv = -1;
    var ZEIT = glaeser.map(function (g) { var t = g.getAttribute('data-zeit').split(':'), m = +t[0] * 60 + +t[1]; return m < 720 ? m + 1440 : m; });
    var uhrIst = ZEIT[0], uhrZiel = ZEIT[0];
    function zeige(k) {
        if (k === aktiv) return;
        aktiv = k;
        glaeser.forEach(function (g, j) { g.classList.toggle('an', j === k); g.setAttribute('aria-hidden', j === k ? 'false' : 'true'); });
        knoepfe.forEach(function (b, j) { if (j === k) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
        // das nächste Glas schon laden, damit der Wechsel sitzt
        [k, k + 1].forEach(function (j) { if (glaeser[j]) $('img', glaeser[j]).loading = 'eager'; });
    }
    function strecke() { return Math.max(1, abend.offsetHeight - feld.offsetHeight); }
    knoepfe.forEach(function (b, j) {
        b.addEventListener('click', function () {
            window.scrollTo({ top: abend.getBoundingClientRect().top + window.pageYOffset + (j + 0.5) / N * strecke(), behavior: ruhig ? 'auto' : 'smooth' });
        });
    });

    // ---------- Scrollen ----------
    var eingang = $('#eingang'), gasse = $('#gasse'), innen = $('#innen-bild'), text = $('#eingang-text'), drinnen = $('#drinnen'), kopf = $('#kopf'), laeuft = false;
    function bild() {
        laeuft = false;
        var h = window.innerHeight, y = window.pageYOffset;
        kopf.classList.toggle('fest', y > eingang.offsetHeight - h * 0.5);
        if (!ruhig && y < eingang.offsetHeight) {
            var p = klemme(y / Math.max(1, eingang.offsetHeight - h), 0, 1), rein = glatt(0, 0.72, p);
            gasse.style.transform = 'scale(' + (1 + 2.1 * rein * rein).toFixed(3) + ')';
            gasse.style.opacity = (1 - glatt(0.4, 0.68, p)).toFixed(3);
            innen.style.opacity = p > 0.36 ? '1' : '0';
            innen.style.transform = 'scale(' + (1.22 - 0.22 * glatt(0.36, 1, p)).toFixed(3) + ')';
            text.style.opacity = (1 - glatt(0.04, 0.26, p)).toFixed(3);
            text.style.visibility = p > 0.27 ? 'hidden' : 'visible';
            drinnen.style.opacity = glatt(0.66, 0.86, p).toFixed(3);
        }
        var q = klemme(-abend.getBoundingClientRect().top / strecke(), 0, 0.9999) * N, k = Math.floor(q);
        zeige(k);
        uhrZiel = ZEIT[k] + (k < N - 1 ? glatt(0.72, 1, q - k) * (ZEIT[k + 1] - ZEIT[k]) * 0.5 : 0);
        uhrIst = ruhig || Math.abs(uhrZiel - uhrIst) < 0.4 ? uhrZiel : uhrIst + (uhrZiel - uhrIst) * 0.11;
        stelle(uhrIst);
        if (uhrIst !== uhrZiel) fordere();
    }
    function fordere() { if (!laeuft) { laeuft = true; window.requestAnimationFrame(bild); } }
    ['scroll', 'resize'].forEach(function (e) { window.addEventListener(e, fordere, { passive: true }); });
    window.addEventListener('load', fordere);
    fordere();

    // ---------- Was passt zu dir? ----------
    var DRINKS = [
        ['spritz', 5, 2], ['smash', 3, 6], ['negroni', 9, 9], ['sour', 1, 5], ['ohne', 2, 0], ['espresso', 6, 7]
    ];
    var herb = $('#r-herb'), stark = $('#r-stark'), wBild = $('#wahl-bild'), jetzt = 'negroni';
    function passt() {
        var h = +herb.value, s = +stark.value, best = null, weit = 1e9;
        herb.setAttribute('aria-valuetext', h < 4 ? 'eher frisch und süß' : h > 6 ? 'eher herb und bitter' : 'dazwischen');
        stark.setAttribute('aria-valuetext', s < 1 ? 'ohne Alkohol' : s < 4 ? 'leicht' : s > 7 ? 'kräftig' : 'mittel');
        DRINKS.forEach(function (d) {
            if ((s === 0) !== (d[0] === 'ohne')) return;
            var w = Math.pow(d[1] - h, 2) + Math.pow(d[2] - s, 2);
            if (w < weit) { weit = w; best = d[0]; }
        });
        if (best === jetzt) return;
        jetzt = best;
        var g = $('#glas-' + best), foto = $('img', g), vor = new Image();
        $('#wahl-name').textContent = $('h3', g).textContent;
        $('#wahl-was').textContent = $('.zutaten', g).textContent;
        wBild.classList.add('wechselt');
        vor.onload = vor.onerror = function () { if (jetzt !== best) return; wBild.src = vor.src; wBild.alt = foto.alt; wBild.classList.remove('wechselt'); };
        vor.src = 'bilder/' + best + '-700.webp?v=2';
    }
    herb.addEventListener('input', passt); stark.addEventListener('input', passt); passt();

    // ---------- Film: läuft einmal, wenn er zu sehen ist ----------
    var film = $('#guss');
    if (!ruhig && 'IntersectionObserver' in window) {
        new IntersectionObserver(function (e) {
            if (e[0].intersectionRatio > 0.45) { if (film.ended || film.currentTime === 0 || film.paused) { var p = film.play(); if (p && p.catch) p.catch(function () { /* Standbild bleibt */ }); } }
            else if (!e[0].isIntersecting) film.pause();
        }, { threshold: [0, 0.45] }).observe(film);
    }

    // ---------- Reservierung ----------
    var form = $('#formular'), ok = $('#formular-ok'), tag = $('#f-tag');
    var d = new Date(); if (d.getDay() === 1) d.setDate(d.getDate() + 1);
    tag.value = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    form.addEventListener('submit', function (e) {
        e.preventDefault();
        var zeit = $('[name=zeit]:checked', form).value, n = $('[name=leute]:checked', form).value, t = tag.value ? new Date(tag.value + 'T12:00:00') : null;
        ok.textContent = t && t.getDay() === 1 ? 'Montags haben wir zu. Such dir einen anderen Tag aus.'
            : 'Notiert: ' + (n === '1' ? 'ein Platz am Tresen' : 'ein Tisch für ' + n) + ' um ' + zeit + ' Uhr' + (t ? ' am ' + t.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' }) : '') + '. Auf dieser Musterseite wird nichts gesendet.';
        ok.hidden = false; blinke();
    });
})();
