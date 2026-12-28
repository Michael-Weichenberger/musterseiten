// Musterseite Beautysalon: Behandlungsliste mit wechselndem Foto, Dinge rutschen aufs Tablett, Terminwahl in drei Schritten
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, klemm = v => Math.min(1, Math.max(0, v)), weich = t => 1 - Math.pow(1 - t, 3);

const menue = $('#menue'), nav = $('#nav'), kopf = $('#kopf'), auftakt = $('#auftakt');
const ueberFoto = () => auftakt.getBoundingClientRect().bottom > 80;
menue.addEventListener('click', () => { const o = nav.classList.toggle('offen'); menue.setAttribute('aria-expanded', o); kopf.classList.toggle('flaeche', o || !ueberFoto()); });
nav.addEventListener('click', () => { nav.classList.remove('offen'); menue.setAttribute('aria-expanded', 'false'); });

// ---- Behandlungen: Zeile öffnen, Foto wechseln ----
const zeilen = $$('.zeile'), fotos = $$('.b-bild');
function zeige(i) { zeilen.forEach((z, k) => { z.classList.toggle('offen', k === i); $('.zeile-kopf', z).setAttribute('aria-expanded', k === i); }); fotos.forEach((f, k) => f.classList.toggle('da', k === i)); }
zeilen.forEach((z, i) => { const k = $('.zeile-kopf', z); k.addEventListener('click', () => zeige(i)); k.addEventListener('mouseenter', () => { if (matchMedia('(hover: hover)').matches) zeige(i); }); k.addEventListener('focus', () => zeige(i)); });

// ---- Pflege: die drei Dinge rutschen beim Scrollen an ihren Platz ----
const tablett = $('#tablett'), dinge = $$('.ding img'), start = [[-90, 70, -24], [0, 120, 16], [90, 60, 28]];
function dingeMalen() {
    const r = tablett.getBoundingClientRect(), t = weich(klemm((innerHeight * .95 - r.top) / (innerHeight * .6)));
    dinge.forEach((d, i) => { const [x, y, w] = start[i], u = 1 - t; d.style.transform = `translate(${(x * u).toFixed(1)}px, ${(y * u).toFixed(1)}px) rotate(${(w * u).toFixed(2)}deg)`; d.style.opacity = klemm(t * 1.6); });
}
let wartet = false;
const beimScrollen = () => { if (wartet) return; wartet = true; requestAnimationFrame(() => { wartet = false; if (!ruhig) dingeMalen(); if (!nav.classList.contains('offen')) kopf.classList.toggle('flaeche', !ueberFoto()); }); };
addEventListener('scroll', beimScrollen, { passive: true }); addEventListener('resize', beimScrollen); beimScrollen();

// ---- Terminwahl ----
const wahlB = $('#wahl-b'), wahlTag = $('#wahl-tag'), wahlZeit = $('#wahl-zeit'), zusammen = $('#zusammen');
const zeiten = ['9:00', '10:30', '13:00', '14:30', '16:00', '17:30'], stand = { b: 0, tag: null, zeit: null };
const tage = []; { const d = new Date(); d.setHours(12, 0, 0, 0); while (tage.length < 5) { d.setDate(d.getDate() + 1); if (d.getDay() >= 2) tage.push(new Date(d)); } }
const kurz = d => d.toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' }), lang = d => d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
const chip = (text, an) => { const b = document.createElement('button'); b.className = 'chip'; b.type = 'button'; b.textContent = text; b.setAttribute('aria-pressed', an); return b; };
function drueck(feld, i) { $$('.chip', feld).forEach((c, k) => c.setAttribute('aria-pressed', k === i)); }
function zeitenBauen() {
    wahlZeit.textContent = ''; stand.zeit = null;
    if (stand.tag === null) { const h = document.createElement('p'); h.className = 'erst'; h.textContent = 'Wählen Sie zuerst einen Tag.'; wahlZeit.append(h); return; }
    zeiten.forEach((z, i) => { const c = chip(z, false), belegt = (stand.tag * 3 + i + stand.b) % 4 === 1 || (tage[stand.tag].getDay() === 6 && i > 2); c.disabled = belegt; if (belegt) c.setAttribute('aria-label', z + ' Uhr, belegt'); c.addEventListener('click', () => { stand.zeit = i; drueck(wahlZeit, i); sagen(); }); wahlZeit.append(c); });
}
function sagen() {
    const b = $$('.chip', wahlB)[stand.b], kopf = `${b.dataset.name}, ${b.dataset.preis}`;
    zusammen.textContent = stand.tag === null ? `${kopf}. Wählen Sie noch Tag und Uhrzeit.` : stand.zeit === null ? `${kopf}, ${lang(tage[stand.tag])}. Wählen Sie noch die Uhrzeit.` : `${b.dataset.name}, ${lang(tage[stand.tag])}, ${zeiten[stand.zeit]} Uhr, ${b.dataset.preis}`;
}
function waehleB(i) { stand.b = i; drueck(wahlB, i); zeitenBauen(); sagen(); }
$$('.chip', wahlB).forEach((c, i) => c.addEventListener('click', () => waehleB(i)));
tage.forEach((d, i) => { const c = chip(kurz(d), false); c.addEventListener('click', () => { stand.tag = i; drueck(wahlTag, i); zeitenBauen(); sagen(); }); wahlTag.append(c); });
zeitenBauen();
$$('[data-buche]').forEach(a => a.addEventListener('click', () => waehleB(+a.dataset.buche)));
window.termin = () => ({ ...stand, text: zusammen.textContent });

const anfrage = $('#anfrage-form');
anfrage.addEventListener('submit', e => { e.preventDefault(); const gut = stand.tag !== null && stand.zeit !== null && anfrage.elements.name.value.trim().length > 1 && anfrage.elements.telefon.value.replace(/\D/g, '').length > 5; $('#anfrage-fehler').hidden = gut; $('#anfrage-ok').hidden = !gut; if (gut) $('#anfrage-ok').focus(); });

// ---- Auftakt: der Name wandert langsamer als die Seite, die Bildkarte wächst beim Scrollen auf volle Breite ----
(() => {
    const marke = document.querySelector('#wortmarke'), karte = document.querySelector('#a-karte'), bild = karte.querySelector('img');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let wartet = false;
    const malen = () => { wartet = false; const y = Math.min(scrollY, innerHeight), a = Math.min(1, y / (innerHeight * .6)); marke.style.translate = `0 ${(y * .42).toFixed(1)}px`; marke.style.opacity = (1 - a * .8).toFixed(3); karte.style.scale = (1 + a * .035).toFixed(4); bild.style.scale = (1.12 - a * .12).toFixed(4); };
    addEventListener('scroll', () => { if (!wartet) { wartet = true; requestAnimationFrame(malen); } }, { passive: true }); malen();
})();
