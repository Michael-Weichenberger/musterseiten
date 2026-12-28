// Zweitbau, Musterseite Altbausanierung: Auftakt, Umbau beim Scrollen, Kostenrechner, Vergleichsbilder, Formular
const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
const root = document.documentElement, ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, B = '/muster/altbausanierung/';
const mach = (t, k) => { const e = document.createElement(t); if (k) e.className = k; return e; };
const klemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), stufe = (a, b, x) => { const t = klemm((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// ---- Menü auf dem Handy ----
const mk = $('#menue-knopf'), menue = $('#menue');
mk.addEventListener('click', () => { const an = !menue.classList.contains('offen'); menue.classList.toggle('offen', an); mk.setAttribute('aria-expanded', an); });

// ---- Auftakt, nur auf der Startseite und nur beim ersten Besuch ----
const auftakt = $('#auftakt');
let gesehen = false; try { gesehen = sessionStorage.getItem('zweitbau-auftakt') === '1'; } catch (e) { }
if (auftakt && !ruhig && !gesehen && scrollY < 10) {
    const name = $('#auftakt-name'), text = name.textContent; name.textContent = '';
    [...text].forEach((b, i) => { const s = mach('span'); s.textContent = b; s.style.transitionDelay = (i * 55) + 'ms'; name.append(s); });
    root.classList.add('auftakt-laeuft');
    requestAnimationFrame(() => requestAnimationFrame(() => { name.classList.add('da'); $('#schnur').classList.add('faellt'); }));
    setTimeout(() => auftakt.classList.add('hoch'), 1900);
    setTimeout(() => { root.classList.remove('auftakt-laeuft'); try { sessionStorage.setItem('zweitbau-auftakt', '1'); } catch (e) { } }, 2900);
}

// ---- Umbau: freigestellte Fotos der Bauteile fahren auseinander, die alten gehen, die neuen setzen sich zum Haus zusammen ----
const umbau = $('#umbau');
if (umbau && !ruhig) {
    const haus = $('#haus'), platz = $('#platz'), regler = $('#umbau-regler'), standText = $('#umbau-stand'), worte = $$('.wort', umbau), STAND = ['Baujahr 1964', 'Entkernt', 'Im Umbau', 'Umbau 2026'];
    $('#haus-ruhig').remove(); root.classList.add('lebt');
    // Weg jedes Bauteils beim Auseinanderfahren, in Tausendsteln der Bühnenbreite, dazu eine leichte Drehung
    const WEG = { dach: [-10, -135, -3], wand: [-70, 46, 0], garage: [96, 24, 2.5] };
    const teile = ['alt', 'neu'].flatMap(art => Object.keys(WEG).map(k => ({ e: $(`#t-${art}-${k}`), art, w: WEG[k] })));
    // Einzelteile, jedes ein eigenes freigestelltes Foto: alte Balken, Ziegel, Fenster, Backsteine, Heizkörper fliegen heraus,
    // neue Balken, Lärchenbretter, Dachziegel, Fenster, Solarmodule, Dämmung und Wärmepumpe fliegen hinein
    const kleine = $$('.klein', platz).map(e => { const d = e.dataset; e.style.left = d.x + '%'; e.style.top = d.y + '%'; e.style.width = d.b + '%'; return { e, art: d.art, w: d.w.split(',').map(Number), g: +d.g || 1, klein: true }; });
    umbau.dataset.stuecke = kleine.length;
    const ganzAlt = $('#t-alt-haus'), ganzNeu = $('#t-neu-haus');
    let kapitel = -1, wartet = false, B = 1, ein = 1;
    function messen() { const w = Math.min(haus.clientWidth, haus.clientHeight * 1000 / 620) * (innerWidth > 900 ? 1.14 : 1); B = w / 1000; platz.style.width = w + 'px'; platz.style.height = w * .62 + 'px'; malen(); }
    function fortschritt() { const o = umbau.getBoundingClientRect().top + scrollY; return klemm((scrollY - o) / (umbau.offsetHeight - innerHeight)); }
    const zeig = (e, d) => { e.style.opacity = d.toFixed(3); e.style.visibility = d < .01 ? 'hidden' : 'visible'; };
    function malen() {
        wartet = false; const p = fortschritt(), s = stufe(.4, .6, p), zu = stufe(.87, .93, p);
        // "ein" läuft beim Laden von 1 nach 0: die Teile des alten Hauses fliegen zusammen
        const auf = Math.max(stufe(.07, .13, p), stufe(0, .12, ein)), e = Math.max(stufe(.1, .36, p) * (1 - stufe(.62, .88, p)), ein * ein * (3 - 2 * ein) * 1.25);
        zeig(ganzAlt, 1 - auf); zeig(ganzNeu, zu);
        for (const t of [...teile, ...kleine]) {
            const fern = t.art === 'alt' ? s : 1 - s, k = e * (1 + fern * .9) * (t.g || 1), da = t.klein ? stufe(.02, .3, e) : 1, mass = t.klein ? .55 + .45 * Math.min(1, e * 1.6) : 1;
            t.e.style.transform = `translate3d(${t.w[0] * k * B}px,${t.w[1] * k * B}px,0) rotate(${t.w[2] * k}deg) scale(${mass})`;
            // die drei großen Hausteile lösen sich nur kurz und verschwinden, dazwischen schweben allein die Einzelteile
            zeig(t.e, (t.klein ? da : 1 - stufe(.1, .42, e)) * (t.art === 'alt' ? auf * (1 - s) : s * (1 - zu)));
        }
        const k = p < .12 ? 0 : p < .5 ? 1 : p < .86 ? 2 : 3;
        if (k !== kapitel) { kapitel = k; umbau.dataset.kapitel = k; worte.forEach((w, i) => w.classList.toggle('an', i === k)); standText.textContent = STAND[k]; }
        if (document.activeElement !== regler) regler.value = Math.round(p * 100);
    }
    const t0 = performance.now() + (root.classList.contains('auftakt-laeuft') ? 1750 : 250); (function zusammen(t) { ein = 1 - klemm((t - t0) / 1900); malen(); if (ein > 0) requestAnimationFrame(zusammen); })(t0);
    const neuMalen = () => { if (!wartet) { wartet = true; requestAnimationFrame(malen); } };
    addEventListener('scroll', neuMalen, { passive: true });
    regler.addEventListener('input', () => { const o = umbau.getBoundingClientRect().top + scrollY; root.style.scrollBehavior = 'auto'; scrollTo(0, o + (umbau.offsetHeight - innerHeight) * regler.value / 100); root.style.scrollBehavior = ''; });
    addEventListener('resize', messen); messen();
}

// ---- Kostenrechner ----
const auswahl = $('#auswahl');
if (auswahl) {
    const TEILE = { dach: ['Dach und Dämmung', 620, 0, 3], fenster: ['Fenster und Fassade', 410, 0, 5], heizung: ['Heizung mit Wärmepumpe', 0, 34000, 2], bad: ['Zwei Bäder', 0, 48000, 6], elektrik: ['Elektrik und Leitungen', 290, 0, 4], grundriss: ['Grundriss öffnen', 180, 0, 4] };
    const tsd = n => (Math.round(n / 1000) * 1000).toLocaleString('de-DE'), fl = $('#flaeche');
    const rechne = () => {
        const qm = +fl.value, an = $$('input[name=teil]:checked', auswahl).map(i => i.value), ul = $('#posten'); let summe = 0, wochen = 14; ul.textContent = '';
        an.forEach(t => { const [name, jeQm, fest, w] = TEILE[t], preis = jeQm * qm + fest; summe += preis; wochen += w; const li = mach('li'), a = mach('span'), b = mach('span'); a.textContent = name; b.textContent = tsd(preis) + ' €'; li.append(a, b); ul.append(li); });
        $('#flaeche-zahl').textContent = qm + ' m²'; $('#kosten').textContent = an.length ? tsd(summe * .92) + ' bis ' + tsd(summe * 1.08) + ' €' : 'Bitte etwas auswählen';
        $('#bauzeit').textContent = an.length ? Math.ceil(wochen / 4.33) + ' Monate' : 'offen'; $('#gewerke').textContent = an.length + ' von 6';
    };
    auswahl.addEventListener('input', rechne); auswahl.addEventListener('submit', e => e.preventDefault()); rechne();
}

// ---- Vergleichsbilder ----
$$('[data-vergleich]').forEach(v => { const r = $('input', v), setz = () => v.style.setProperty('--x', r.value + '%'); r.addEventListener('input', setz); setz(); });

// ---- Leiste auf der Leistungsseite ----
const leiste = $('#leiste');
if (leiste && 'IntersectionObserver' in window) {
    const links = $$('a', leiste), io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('an', a.hash === '#' + e.target.id)); }), { rootMargin: '-40% 0px -50% 0px' });
    $$('.gewerk').forEach(g => io.observe(g));
}

// ---- Formular: sendet nichts ----
const form = $('#anfrage-form');
if (form) form.addEventListener('submit', e => { e.preventDefault(); const gut = form.elements.name.value.trim().length > 1 && form.elements.telefon.value.replace(/\D/g, '').length > 5; $('#anfrage-fehler').hidden = gut; $('#anfrage-ok').hidden = !gut; if (gut) $('#anfrage-ok').focus(); });
