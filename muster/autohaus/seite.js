// Musterseite Autohaus: Wagen wählen (Farbe, Zahl und Zettel wechseln), Hof von oben, Werkstatt-Karten auf dem Bogen
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
const menue = $('#menue'), nav = $('#nav');
menue.addEventListener('click', () => menue.setAttribute('aria-expanded', nav.classList.toggle('offen')));
nav.addEventListener('click', () => { nav.classList.remove('offen'); menue.setAttribute('aria-expanded', 'false'); });

// ---- Probefahrt ----
const knoepfe = $$('.w-knopf'), wagen = $$('.wagen'), buchten = $$('.bucht'), gross = $('#gross'), zettel = $('#anfrage-form'); let jetzt = null, zahl = 110, lauf = 0;
function zaehlen(ziel) { cancelAnimationFrame(lauf); const von = zahl, t0 = performance.now(); if (ruhig) { zahl = ziel; gross.textContent = ziel; return; }
    const schritt = t => { const q = Math.min(1, (t - t0) / 700), e = 1 - Math.pow(1 - q, 3); zahl = Math.round(von + (ziel - von) * e); gross.textContent = zahl; if (q < 1) lauf = requestAnimationFrame(schritt); }; lauf = requestAnimationFrame(schritt); }
function waehlen(id) {
    if (id === jetzt) return; const k = knoepfe.find(x => x.dataset.id === id), d = k.dataset, erst = jetzt === null; jetzt = id;
    knoepfe.forEach(x => x.setAttribute('aria-pressed', x === k));
    wagen.forEach(w => { if (w.dataset.id === id) { w.classList.add('sprung'); w.classList.remove('fort'); void w.offsetWidth; w.classList.remove('sprung'); w.classList.add('da'); } else if (w.classList.contains('da')) { w.classList.remove('da'); w.classList.add('fort'); } else w.classList.remove('fort'); });
    document.documentElement.style.setProperty('--farbe', d.farbe); document.documentElement.style.setProperty('--wand', d.wand); zaehlen(+d.ps);
    $('#z-name').textContent = d.name; $('#z-antrieb').textContent = d.antrieb; $('#z-ez').textContent = d.ez; $('#z-km').textContent = d.km; $('#z-preis').textContent = d.preis; $('#z-platz').textContent = 'Platz ' + (knoepfe.indexOf(k) + 1);
    if (!erst && !ruhig) { zettel.classList.remove('wechsel'); void zettel.offsetWidth; zettel.classList.add('wechsel'); }
    buchten.forEach(b => b.classList.toggle('vorn', b.dataset.id === id));
    $('#hof-name').textContent = d.name; $('#hof-daten').textContent = `${d.ps} PS, ${d.antrieb}, ${d.ez}, ${d.km}`; $('#hof-preis').textContent = d.preis; $('#hof-seite').href = `/muster/autohaus/wagen/${id}/`;
}
knoepfe.forEach(k => k.addEventListener('click', () => waehlen(k.dataset.id)));
buchten.forEach(b => { b.addEventListener('click', () => waehlen(b.dataset.id)); b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') waehlen(b.dataset.id); }); });
$('#hof-probe').addEventListener('click', () => { $('#probe').scrollIntoView(); zettel.elements.name.focus({ preventScroll: true }); });
// Die nächsten sechs Werktage als Auswahl
const tage = $('#tage'), TAG = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa']; let tag = null;
for (let d = new Date(), n = 0; n < 6;) { d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1); if (d.getDay() === 0) continue; const b = document.createElement('button'), z = document.createElement('b'); b.type = 'button'; b.className = 'tag'; b.dataset.tag = `${TAG[d.getDay()]} ${d.getDate()}.${d.getMonth() + 1}.`; b.setAttribute('aria-pressed', n === 0); b.append(TAG[d.getDay()], z); z.textContent = d.getDate(); if (n === 0) tag = b.dataset.tag; $('#anfrage-ok').hidden = true; tage.append(b); n++; }
tage.addEventListener('click', e => { const b = e.target.closest('.tag'); if (!b) return; tag = b.dataset.tag; $('#anfrage-ok').hidden = true; $$('.tag', tage).forEach(x => x.setAttribute('aria-pressed', x === b)); });
zettel.addEventListener('submit', e => { e.preventDefault(); const gut = zettel.elements.name.value.trim().length > 1 && zettel.elements.telefon.value.replace(/\D/g, '').length >= 6; $('#anfrage-fehler').hidden = gut; $('#anfrage-ok').hidden = !gut; if (gut) $('#anfrage-ok').focus(); });
const vorwahl = new URLSearchParams(location.search).get('wagen');
waehlen(knoepfe.some(k => k.dataset.id === vorwahl) ? vorwahl : 'kompakt');

// ---- Werkstatt: Karten auf dem Bogen, endlos, zum Ziehen und Werfen ----
const band = $('#band'), karten = $$('.karte'), N = karten.length; let pos = 0, ziel = 0, tempo = 0, zieht = false, x0 = 0, p0 = 0, xl = 0, tl = 0, takt = 0;
function setzen() {
    const b = band.clientWidth, kb = karten[0].offsetWidth, weite = kb * 1.08, tief = b < 700 ? 26 : 34;
    karten.forEach((k, i) => { let d = i - pos; d = ((d + N / 2) % N + N) % N - N / 2; const a = Math.abs(d); k.style.transform = `translate(${(d * weite).toFixed(1)}px,${(d * d * tief).toFixed(1)}px) rotate(${(d * 7).toFixed(2)}deg) scale(${(1 - Math.min(a, 2) * .07).toFixed(3)})`; k.style.zIndex = 10 - Math.round(a * 2); k.style.opacity = a > N / 2 - .6 ? Math.max(0, (N / 2 - a) / .6) : 1; });
    $('#rs-rot').style.strokeDashoffset = (pos * 92).toFixed(1); $('#rs-lauf').setAttribute('startOffset', (-((pos * 260) % 1040 + 1040) % 1040 - 200).toFixed(1));
    band.dataset.pos = pos.toFixed(3);
}
function laufen() { takt = 0; if (zieht) return; if (Math.abs(tempo) > .0005) { pos += tempo; tempo *= .94; ziel = Math.round(pos + tempo * 8); } else { tempo = 0; pos += (ziel - pos) * .14; } setzen(); if (Math.abs(ziel - pos) > .002 || tempo) takt = requestAnimationFrame(laufen); else { pos = ziel; setzen(); } }
const los = () => { if (!takt) takt = requestAnimationFrame(laufen); };
function schieben(n) { ziel = Math.round(ziel) + n; tempo = 0; if (ruhig) { pos = ziel; setzen(); } else los(); }
$('#weiter').addEventListener('click', () => schieben(1)); $('#zurueck').addEventListener('click', () => schieben(-1));
band.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button) return; zieht = true; x0 = xl = e.clientX; p0 = pos; tl = performance.now(); tempo = 0; band.classList.add('zieht'); band.setPointerCapture(e.pointerId); });
band.addEventListener('pointermove', e => { if (!zieht) return; const kb = karten[0].offsetWidth * 1.08, t = performance.now(); pos = p0 - (e.clientX - x0) / kb; tempo = -((e.clientX - xl) / kb) / Math.max(1, (t - tl) / 16.7); xl = e.clientX; tl = t; setzen(); });
const ende = () => { if (!zieht) return; zieht = false; band.classList.remove('zieht'); ziel = Math.round(pos + tempo * 8); if (ruhig) { tempo = 0; pos = ziel; setzen(); } else los(); };
band.addEventListener('pointerup', ende); band.addEventListener('pointercancel', ende);
addEventListener('resize', setzen); setzen();
window.autohaus = () => ({ wagen: jetzt, zahl: gross.textContent, name: $('#z-name').textContent, preis: $('#z-preis').textContent, platz: $('#z-platz').textContent, farbe: getComputedStyle(document.documentElement).getPropertyValue('--farbe').trim(), tag, tage: $$('.tag').length, vorn: (buchten.find(b => b.classList.contains('vorn')) || {}).dataset?.id, pos: +band.dataset.pos, ziel });
window.autohausSchieben = schieben;
