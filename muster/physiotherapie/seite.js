/* Musterseite Physiotherapie. Ohne Bibliothek, ohne Verbindung nach außen. */
(function () {
    'use strict';
    var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
    var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches || /ruhig=1/.test(location.search);
    var knopf = $('#menue-knopf'), menue = $('#menue');
    knopf.addEventListener('click', function () { knopf.setAttribute('aria-expanded', String(menue.classList.toggle('offen'))); });
    menue.addEventListener('click', function () { menue.classList.remove('offen'); knopf.setAttribute('aria-expanded', 'false'); });
    var anfrage = $('#anfrage-form');
    anfrage.addEventListener('submit', function (e) { e.preventDefault(); if (!anfrage.reportValidity()) return; var ok = $('#anfrage-ok'); ok.hidden = false; ok.focus(); });

    var S = {"nacken": ["Nacken", "Kopf zur Seite neigen", "Langes Sitzen, Autofahren oder das Handy. Manchmal zieht es bis in den Kopf oder in die Arme.", "Stellen Sie sich aufrecht hin und lassen Sie die Schultern locker. Neigen Sie den Kopf langsam zur Seite, halten Sie kurz und wechseln Sie. Fünfmal je Seite.", "Bei Schwindel, Taubheit oder Kribbeln in den Händen nicht üben."], "schulter": ["Schulter", "Band auseinanderziehen", "Es schmerzt beim Heben des Arms, beim Anziehen oder nachts auf der Seite.", "Halten Sie das Band vor der Brust und ziehen Sie es langsam auseinander. Die Schultern bleiben dabei unten. Zehnmal.", "Nach einem Sturz oder einer Operation erst üben, wenn der Arm freigegeben ist."], "ruecken": ["Oberer Rücken", "Katzenbuckel", "Steif zwischen den Schulterblättern, oft nach vielen Stunden am Schreibtisch.", "Knien Sie sich im Vierfüßlerstand auf die Matte. Machen Sie den Rücken langsam rund und dann wieder gerade, im Takt Ihres Atems. Achtmal.", "Bei Schmerzen in der Brust rufen Sie bitte sofort ärztliche Hilfe."], "kreuz": ["Kreuz", "Becken anheben", "Kreuzschmerzen haben viele Gründe. Welche Bewegung Ihnen guttut, finden wir gemeinsam heraus.", "Legen Sie sich auf den Rücken und stellen Sie die Füße auf. Heben Sie das Becken an, bis Oberkörper und Oberschenkel eine Linie bilden. Zehnmal.", "Bei Taubheit im Bein oder Problemen mit Blase und Darm gehen Sie bitte sofort zum Arzt."], "knie": ["Knie", "Halbe Kniebeuge", "Nach einer Verletzung, nach einer Operation oder wenn Treppen schwerfallen.", "Schieben Sie das Gesäß nach hinten, als wollten Sie sich setzen. Die Fersen bleiben am Boden. Achtmal.", "Ist das Knie dick oder heiß, warten Sie mit dem Üben auf den Befund."], "sprunggelenk": ["Sprunggelenk", "Auf die Zehenspitzen", "Umgeknickt, und seitdem fühlt sich der Fuß unsicher an.", "Heben Sie die Fersen langsam an, halten Sie zwei Sekunden und senken Sie sie wieder. Halten Sie sich anfangs an der Sprossenwand fest. Zwölfmal.", "Können Sie nicht auftreten, lassen Sie den Fuß zuerst röntgen."]};
    var u = $('#uebung'), bl = $('#bilder'), start = ['k-stelle', 'k-titel', 'k-woher', 'k-uebung', 'k-achtung'].map(function (i) { return [i, document.getElementById(i).textContent]; });
    function zeige(k) {
        if (k) u.dataset.stelle = k; else delete u.dataset.stelle;
        $$('[data-b]').forEach(function (p) { p.classList.toggle('an', p.dataset.b === (k || 'stand')); });
        $$('.stellen button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.s === k)); });
        start.forEach(function (t, i) { document.getElementById(t[0]).textContent = k ? S[k][i] : t[1]; });
        $('#k-zurueck').hidden = !k; $('#f-stelle').value = k ? S[k][0] : '';
    }
    $$('[data-s]').forEach(function (b) { b.addEventListener('click', function () { zeige(u.dataset.stelle === b.dataset.s ? '' : b.dataset.s); }); });
    $('#k-zurueck').addEventListener('click', function () { zeige(''); });
    function punkte() { var b = bl.clientWidth, h = bl.clientHeight, schmal = innerWidth <= 760, s = Math.max(b / 2000, h / 1123), x0 = (b - 2000 * s) / 2, y0 = h - 1123 * s;
        $$('.punkt').forEach(function (p) { var x = +p.dataset.x / 100, y = +p.dataset.y / 100; p.style.left = (schmal ? (x - 0.17) / 0.4943 * b : x0 + x * 2000 * s) + 'px'; p.style.top = (schmal ? (y - 0.12) / 0.88 * h : y0 + y * 1123 * s) + 'px'; }); }
    punkte(); addEventListener('resize', punkte);
    var A = { kasse: [['Rezept holen', 'Ihre Ärztin schreibt Behandlung und Anzahl auf, oft sechs Termine.'], ['Bald anrufen', 'Die Behandlung muss in der Regel innerhalb von 28 Tagen beginnen.'], ['Zum ersten Termin kommen', 'Bringen Sie Rezept, Karte und bequeme Kleidung mit.'], ['Zuzahlung', '10 € je Rezept und zehn Prozent der Kosten, wenn Sie nicht befreit sind.']],
        selbst: [['Anrufen', 'Für Massage und Training brauchen Sie kein Rezept. Für eine Behandlung brauchen Sie meist eines, auch privat.'], ['Preis vorher wissen', 'Sie bekommen die Kosten schriftlich, bevor wir anfangen.'], ['Zum ersten Termin kommen', 'Bringen Sie bequeme Kleidung und vorhandene Befunde mit.'], ['Rechnung', 'Sie kommt am Ende der Behandlung. Privat Versicherte reichen sie ein.']] };
    $$('.art button').forEach(function (b) { b.addEventListener('click', function () { $$('.art button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); $$('#schritte li').forEach(function (l, i) { l.firstElementChild.textContent = A[b.dataset.a][i][0]; l.lastElementChild.textContent = A[b.dataset.a][i][1]; }); }); });

})();
