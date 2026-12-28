// Musterseite Onlineshop Keramik: Filter, Warenkorb, das Produktfoto fliegt in den Korb, Kasse
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, geld = n => n.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
const VERSAND = 5.9, FREI_AB = 80;

const menue = $('#menue'), nav = $('#nav');
menue.addEventListener('click', () => menue.setAttribute('aria-expanded', nav.classList.toggle('offen')));
nav.addEventListener('click', () => { nav.classList.remove('offen'); menue.setAttribute('aria-expanded', 'false'); });

// ---- Filter ----
const waren = $$('.ware'), filter = $$('#filter .chip');
filter.forEach(c => c.addEventListener('click', () => { filter.forEach(x => x.setAttribute('aria-pressed', x === c)); waren.forEach(w => w.hidden = c.dataset.art !== 'alle' && w.dataset.art !== c.dataset.art); }));

// ---- Korb ----
const korb = new Map(), dialog = $('#korb'), knopf = $('#korb-knopf'), zahl = $('#korb-zahl'), posten = $('#posten');
const mach = (tag, kl, text) => { const e = document.createElement(tag); if (kl) e.className = kl; if (text != null) e.textContent = text; return e; };
function stand() { let n = 0, ware = 0; korb.forEach((m, id) => { n += m; ware += m * +$(`.ware[data-id="${id}"]`).dataset.preis; }); const versand = n === 0 || ware >= FREI_AB ? 0 : VERSAND; return { anzahl: n, ware, versand, gesamt: ware + versand }; }
function malen() {
    const s = stand(); zahl.textContent = s.anzahl; posten.textContent = '';
    korb.forEach((m, id) => {
        const w = $(`.ware[data-id="${id}"]`), li = mach('li'), bild = new Image(); bild.src = $('img', w).getAttribute('src'); bild.alt = ''; bild.width = bild.height = 72;
        const menge = mach('div', 'menge'), minus = mach('button', '', '−'), plus = mach('button', '', '+'); minus.type = plus.type = 'button';
        minus.setAttribute('aria-label', w.dataset.name + ': eins weniger'); plus.setAttribute('aria-label', w.dataset.name + ': eins mehr');
        minus.addEventListener('click', () => aendern(id, -1)); plus.addEventListener('click', () => aendern(id, 1));
        menge.append(minus, mach('span', '', m), plus, mach('em', '', '')); li.append(bild, mach('p', 'p-name', w.dataset.name), mach('p', 'p-preis', geld(m * +w.dataset.preis)), menge); posten.append(li);
    });
    const leer = s.anzahl === 0; $('#korb-leer').hidden = !leer; $('#summe').hidden = leer; $('#zur-kasse').hidden = leer; $('#frei').hidden = leer;
    $('#s-ware').textContent = geld(s.ware); $('#s-versand').textContent = s.versand ? geld(s.versand) : 'kostenlos'; $('#s-gesamt').textContent = geld(s.gesamt);
    $('#frei').textContent = s.ware >= FREI_AB ? 'Ihr Paket geht ohne Versandkosten raus.' : `Noch ${geld(FREI_AB - s.ware)} bis zum kostenlosen Versand.`;
    $('#kasse-stand').textContent = leer ? 'Ihr Korb ist noch leer.' : `${s.anzahl} ${s.anzahl === 1 ? 'Stück' : 'Stücke'} im Korb, zusammen ${geld(s.gesamt)}${s.versand ? ' mit Versand' : ', Versand kostenlos'}.`;
}
function aendern(id, d) { const m = (korb.get(id) || 0) + d; if (m <= 0) korb.delete(id); else korb.set(id, m); malen(); }
// Das Foto des Stücks fliegt als flaches Bild zum Korb-Knopf
function fliegen(bild) {
    const a = bild.getBoundingClientRect(), z = knopf.getBoundingClientRect(), f = bild.cloneNode(); f.removeAttribute('srcset'); f.removeAttribute('sizes'); f.className = 'flieger'; f.alt = '';
    f.style.width = a.width + 'px'; f.style.height = a.height + 'px'; f.style.transform = `translate(${a.left}px, ${a.top}px)`; document.body.append(f);
    const k = 44 / a.width, ziel = `translate(${z.left + z.width / 2 - 22}px, ${z.top + z.height / 2 - 22}px) scale(${k})`;
    f.animate([{ transform: f.style.transform, opacity: 1 }, { transform: ziel, opacity: .9, offset: .85 }, { transform: ziel, opacity: 0 }], { duration: 650, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = () => { f.remove(); knopf.classList.remove('hui'); void knopf.offsetWidth; knopf.classList.add('hui'); };
}
waren.forEach(w => $('.rein', w).addEventListener('click', () => { aendern(w.dataset.id, 1); if (!ruhig) fliegen($('img', w)); }));

// ---- Tisch von oben über den ganzen Bildschirm: beim Scrollen wechseln Gedeck und Tageslicht, Antippen zeigt Namen, Preis und Foto ----
const stuecke = $$('.stueck'), gedecke = $$('#gedecke .chip'), braende = $$('#braende .chip'), platte = $('#platte'), auftakt = $('#auftakt'), karte = $('#ps-karte'), holz = $('.platte-holz');
const BRAND = ['Glasiert und bei 1.240 Grad gebrannt', 'Nach dem ersten Brand bei 950 Grad, noch ohne Glasur', 'Frisch gedreht, der Ton ist noch grau und weich'], UHR = ['7:30 Uhr', '15:00 Uhr', '19:30 Uhr'];
let gedeck = 0, gewaehlt = null, brand = 0, lauf = 0;
const sanft = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function legen() {
    let k = 0;
    stuecke.forEach((s, i) => {
        const d = s.dataset, an = +d.gedeck === gedeck;
        Object.assign(s.style, { left: d.x + '%', top: d.y + '%', width: d.b + '%', opacity: an ? 1 : 0, transitionDelay: an ? 140 + k++ * 110 + 'ms' : '0ms' });
        s.style.transform = an ? `translate(-50%,-50%) rotate(${d.r}deg)` : `translate(-50%,-62%) rotate(${+d.r + (i % 2 ? 22 : -22)}deg) scale(1.55)`;
        s.classList.toggle('weg', !an); s.tabIndex = an ? 0 : -1; s.dataset.tiefe = 5 + (i % 4) * 4;
        $('.punkt', s).style.rotate = -d.r + 'deg';
    });
}
function zeigen(id) {
    const w = $(`.ware[data-id="${id}"]`), erster = stuecke.find(s => +s.dataset.gedeck === gedeck && s.dataset.id === id); gewaehlt = id;
    stuecke.forEach(s => s.classList.toggle('gewaehlt', +s.dataset.gedeck === gedeck && s.dataset.id === id));
    $('#ps-nr').textContent = $('.punkt', erster).textContent; $('#ps-name').textContent = w.dataset.name; $('#ps-text').textContent = $('.ware-text p', w).textContent; $('#ps-preis').textContent = geld(+w.dataset.preis);
    const b = $('#pk-bild'), q = $('img', w); if (b.getAttribute('src') !== q.getAttribute('src')) { b.src = q.getAttribute('src'); b.alt = q.alt; } $('#pk-name').textContent = w.dataset.name; $('#pk-brand').textContent = BRAND[brand];
}
function decken(g) { if (g === gedeck) return; gedeck = g; gedecke.forEach(x => x.setAttribute('aria-pressed', +x.dataset.gedeck === g)); $('#tageszeit').textContent = UHR[g]; legen(); zeigen(stuecke.find(s => +s.dataset.gedeck === g).dataset.id); }
function auf(an) { karte.classList.toggle('offen', an); karte.setAttribute('aria-hidden', !an); $('#ps-auf').setAttribute('aria-expanded', an); }
const strecke = () => auftakt.offsetHeight - platte.offsetHeight, oben = () => parseFloat(getComputedStyle(platte).top) || 0;
function rollen() {
    const p = lauf ? Math.min(1, Math.max(0, (oben() - auftakt.getBoundingClientRect().top) / strecke())) : 0;
    $('#licht-morgen').style.opacity = 1 - sanft(.08, .42, p); $('#licht-abend').style.opacity = sanft(.58, .86, p);
    holz.style.transform = `scale(${1.1 - .1 * p}) rotate(${-1.2 + 2.4 * p}deg)`;
    if (lauf) decken(Math.min(2, Math.floor(p * 3)));
    platte.dataset.p = p.toFixed(3);
    const f = $('.fenster img'), r = f.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) f.style.objectPosition = `50% ${(15 + 70 * (1 - (r.top + r.height) / (innerHeight + r.height))).toFixed(1)}%`;
}
stuecke.forEach(s => s.addEventListener('click', () => zeigen(s.dataset.id)));
gedecke.forEach(c => c.addEventListener('click', () => { const g = +c.dataset.gedeck; if (lauf) scrollTo({ top: scrollY + auftakt.getBoundingClientRect().top - oben() + strecke() * (g + .5) / 3 }); decken(g); }));
braende.forEach(c => c.addEventListener('click', () => { brand = +c.dataset.brand; braende.forEach(x => x.setAttribute('aria-pressed', x === c)); $('#stuecke').dataset.brand = brand; $('#pk-brand').textContent = BRAND[brand]; }));
$('#ps-auf').addEventListener('click', () => auf(!karte.classList.contains('offen')));
$('#pk-zu').addEventListener('click', () => auf(false));
$('#ps-rein').addEventListener('click', () => { aendern(gewaehlt, 1); if (!ruhig) fliegen($('img', stuecke.find(s => +s.dataset.gedeck === gedeck && s.dataset.id === gewaehlt))); });
if (!ruhig) {
    document.documentElement.classList.add('tischlauf'); lauf = 1;
    platte.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const r = platte.getBoundingClientRect(), mx = (e.clientX - r.left) / r.width - .5, my = (e.clientY - r.top) / r.height - .5; stuecke.forEach(s => { s.style.translate = `${(-mx * s.dataset.tiefe).toFixed(1)}px ${(-my * s.dataset.tiefe).toFixed(1)}px`; }); });
    platte.addEventListener('pointerleave', () => stuecke.forEach(s => { s.style.translate = '0px 0px'; }));
}
gedeck = -1; legen(); void platte.offsetWidth;
const start = () => { rollen(); if (gedeck < 0) decken(0); };
if (document.readyState === 'complete') start(); else addEventListener('load', start);
addEventListener('scroll', rollen, { passive: true }); addEventListener('resize', rollen);
window.tisch = () => ({ gedeck, gewaehlt, brand, p: +platte.dataset.p, abend: +$('#licht-abend').style.opacity, karte: karte.classList.contains('offen'), bild: $('#pk-bild').getAttribute('src'), da: stuecke.filter(s => !s.classList.contains('weg')).length, name: $('#ps-name').textContent, preis: $('#ps-preis').textContent });

knopf.addEventListener('click', () => dialog.showModal());
$('#korb-zu').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
$('#zur-kasse').addEventListener('click', () => dialog.close());
malen();
window.korb = () => ({ ...stand(), text: $('#kasse-stand').textContent });

const anfrage = $('#anfrage-form');
anfrage.addEventListener('submit', e => { e.preventDefault(); const gut = stand().anzahl > 0 && anfrage.elements.name.value.trim().length > 1 && /^\S+@\S+\.\S+$/.test(anfrage.elements.email.value.trim()); $('#anfrage-fehler').hidden = gut; $('#anfrage-ok').hidden = !gut; if (gut) $('#anfrage-ok').focus(); });
