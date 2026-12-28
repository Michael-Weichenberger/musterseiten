/* Musterseite Friseur und Barbier. Ohne Bibliothek, ohne Verbindung nach außen. */
(function () {
    'use strict';
    var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
    var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches || /ruhig=1/.test(location.search);
    var knopf = $('#menue-knopf'), menue = $('#menue');
    knopf.addEventListener('click', function () { knopf.setAttribute('aria-expanded', String(menue.classList.toggle('offen'))); });
    menue.addEventListener('click', function () { menue.classList.remove('offen'); knopf.setAttribute('aria-expanded', 'false'); });
    var anfrage = $('#anfrage-form');
    anfrage.addEventListener('submit', function (e) { e.preventDefault(); if (!anfrage.reportValidity()) return; var ok = $('#anfrage-ok'); ok.hidden = false; ok.focus(); });
    var H = { buzz: ['Buzzcut', ['Buzzcut', 15, 16]], low: ['Low Fade', ['Low Fade', 30, 27]], skin: ['Skin Fade', ['Skin Fade', 40, 32]], crop: ['French Crop', ['French Crop mit Fade', 40, 34]] };
    var B = { voll: ['Vollbart', null], kurz: ['Bart gestutzt', ['Bart trimmen und Konturen', 20, 16]], glatt: ['glatt rasiert', ['Nassrasur mit dem Messer', 30, 26]] };
    var buehne = $('#buehne'), handy = matchMedia('(max-width:760px)'), geladen = {}, jetzt = 'vorher';
    geladen[jetzt] = buehne.querySelector('img');
    function datei(k) { return 'bilder/' + k + (handy.matches ? '-handy' : '') + '.webp'; }
    function hole(k, dann) {
        if (geladen[k]) { if (dann) dann(geladen[k]); return; }
        var b = new Image(); b.alt = ''; b.decoding = 'async';
        b.onload = function () { if (!geladen[k]) { geladen[k] = b; buehne.insertBefore(b, $('#stand')); } if (dann) requestAnimationFrame(function () { dann(geladen[k]); }); };
        b.src = datei(k);
    }
    function zeige() {
        var hw = $('input[name=haar]:checked'); if (!hw) return; $('#bart-feld').disabled = false; var h = hw.value, b = $('input[name=bart]:checked').value, k = h + '-' + b, posten = [H[h][1], B[b][1]].filter(Boolean);
        jetzt = k; buehne.dataset.zustand = k; $('#stand').textContent = H[h][0] + ', ' + B[b][0];
        hole(k, function (bild) { if (jetzt !== k) return; $$('#buehne img').forEach(function (i) { i.classList.toggle('da', i === bild); }); });
        $('#posten').innerHTML = posten.map(function (p) { return '<li><span>' + p[0] + '</span><span>' + p[1] + ' Min</span><span>' + p[2] + ' €</span></li>'; }).join('');
        $('#leer').hidden = posten.length > 0;
        var min = posten.reduce(function (s, p) { return s + p[1]; }, 0), euro = posten.reduce(function (s, p) { return s + p[2]; }, 0);
        $('#dauer').textContent = min + ' Min im Stuhl'; $('#summe').textContent = euro + ' €';
        $('#mitnahme').textContent = posten.length ? 'Gewählt: ' + posten.map(function (p) { return p[0]; }).join(' und ') + ', zusammen ' + min + ' Minuten für ' + euro + ' €.' : 'Gewählt: noch nichts, das klären wir am Telefon.';
        ['buzz', 'low', 'skin', 'crop'].forEach(function (x) { hole(x + '-' + b); }); ['voll', 'kurz', 'glatt'].forEach(function (x) { hole(h + '-' + x); });
    }
    $$('.reihe input').forEach(function (i) { i.addEventListener('change', zeige); });
    addEventListener('load', function () { setTimeout(zeige, 600); });

})();
