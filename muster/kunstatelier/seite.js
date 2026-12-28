// Musterseite Künstler-Portfolio: Bilderfächer im Auftakt, Bilderwand zieht beim Scrollen quer vorbei, große Ansicht, Anfrage
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, klemm = v => Math.min(1, Math.max(0, v));

const menue = $('#menue'), nav = $('#nav');
menue.addEventListener('click', () => menue.setAttribute('aria-expanded', nav.classList.toggle('offen')));
nav.addEventListener('click', () => { nav.classList.remove('offen'); menue.setAttribute('aria-expanded', 'false'); });

// ---- Bilderwand: die Höhe des Abschnitts ist der Weg, den die Leiste quer zurücklegt ----
const wand = $('#werke'), leiste = $('#leiste'), werke = $$('.werk'), zaehler = $('#zaehler');
let weg = 0, stand = 0;
function messen() { weg = Math.max(0, leiste.scrollWidth - innerWidth); wand.style.height = innerHeight + weg + 'px'; malen(); }
function malen() {
    const x = klemm(-wand.getBoundingClientRect().top / (weg || 1)) * weg; leiste.style.transform = `translateX(${-x.toFixed(1)}px)`;
    const mitte = innerWidth / 2; let nah = 0, best = 1e9;
    werke.forEach((w, i) => { const r = w.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - mitte); if (d < best) { best = d; nah = i; } });
    if (nah !== stand) { stand = nah; zaehler.textContent = `Bild ${nah + 1} von ${werke.length}`; }
}
if (!ruhig) {
    root.classList.add('lebt'); let wartet = false;
    addEventListener('scroll', () => { if (wartet) return; wartet = true; requestAnimationFrame(() => { wartet = false; malen(); }); }, { passive: true });
    addEventListener('resize', messen); addEventListener('load', messen); $$('img', leiste).forEach(b => b.addEventListener('load', messen)); messen();
} else zaehler.hidden = true;
window.wand = () => ({ bild: stand, weg: Math.round(weg), x: leiste.style.transform });

// ---- Bilderfächer: sechs Keile, der Zeiger wandert beim Scrollen, das Bild unter dem Zeiger klappt auf ----
const fa = $('#faecher'), buehne = $('#fa-buehne'), keile = $$('.keil', buehne), zeiger = $('#fa-zeiger'), nabe = $('#fa-nabe'), striche = $('#fa-striche');
const daten = werke.map(w => { const ps = $$('.schild p', w); return { titel: $('h3', w).textContent, daten: ps[0].textContent, preis: ps[1].textContent, breit: +ps[0].textContent.match(/(\d+) ×/)[1], knopf: $('.haengt', w) }; });
let fR = 0, fr0 = 0, fx = 0, fy = 0, schmal = false, vorn = -1, fp = 0;
const sanft = v => v * v * (3 - 2 * v);
function faMessen() {
    const b = buehne.getBoundingClientRect(); schmal = innerWidth <= 760;
    fx = b.width / 2; fy = b.height; fR = schmal ? b.height - 22 : Math.min(b.width / 2, b.height) - 22; fr0 = fR * (schmal ? .4 : .37);
    Object.assign(nabe.style, { left: fx - fr0 + 'px', top: fy - fr0 + 'px', width: 2 * fr0 + 'px', height: fr0 + 'px' });
    Object.assign(zeiger.style, { left: fx + 'px', top: fy + 'px', width: fR + 16 + 'px' });
    striche.textContent = '';
    for (let k = 0; k <= 60; k++) { const s = document.createElement('i'), w = k * 3 * Math.PI / 180; if (k % 5 === 0) s.className = 'lang'; s.style.transform = `translate(${(fx - Math.cos(w) * (fR + 5)).toFixed(1)}px,${(fy - Math.sin(w) * (fR + 5)).toFixed(1)}px) rotate(${k * 3 + 90}deg)`; striche.append(s); }
    faMalen();
}
function faMalen() {
    const weit = fa.offsetHeight - innerHeight, n = keile.length;
    fp = root.classList.contains('lebt') && weit > 50 ? klemm(-fa.getBoundingClientRect().top / weit) * (n - 1) : 1;
    const g = keile.map((_, i) => 1 + 2.6 * sanft(Math.max(0, 1 - Math.abs(fp - i)))), summe = g.reduce((a, b) => a + b, 0);
    let a = 180; const rand = g.map(v => { const von = a; a -= v / summe * 180; return [von, a]; }), mitte = rand.map(r => (r[0] + r[1]) / 2);
    const i0 = Math.min(n - 1, Math.floor(fp)), i1 = Math.min(n - 1, i0 + 1), f = fp - i0, nadel = mitte[i0] + (mitte[i1] - mitte[i0]) * f, dreh = schmal ? 90 - nadel : 0;
    const pkt = (w, r) => [fx + Math.cos(w * Math.PI / 180) * r, fy - Math.sin(w * Math.PI / 180) * r];
    keile.forEach((k, i) => {
        const von = rand[i][0] + dreh - .35, bis = rand[i][1] + dreh + .35, p = [], schritte = Math.max(2, Math.ceil((von - bis) / 3));
        for (let s = 0; s <= schritte; s++) p.push(pkt(von + (bis - von) * s / schritte, fR));
        for (let s = schritte; s >= 0; s--) p.push(pkt(von + (bis - von) * s / schritte, fr0 + 3));
        k.style.clipPath = `polygon(${p.map(q => q[0].toFixed(1) + 'px ' + q[1].toFixed(1) + 'px').join(',')})`;
        const xs = p.map(q => q[0]), ys = p.map(q => q[1]), l = Math.min(...xs), t = Math.min(...ys), b = Math.max(...xs) - l, h = Math.min(fy, Math.max(...ys)) - t;
        const bild = $('img', k), v = bild.width / bild.height, bb = Math.max(b, h * v), hh = bb / v;
        Object.assign(bild.style, { left: l + (b - bb) / 2 + 'px', top: t + (h - hh) / 2 + 'px', width: bb + 'px', height: hh + 'px' });
        const q = pkt(mitte[i] + dreh, fR - 20); $('.keil-nr', k).style.transform = `translate(${(q[0] - 4).toFixed(1)}px,${(q[1] - 6).toFixed(1)}px)`;
    });
    zeiger.style.transform = `rotate(${-(nadel + dreh)}deg)`;
    $('#fa-zahl').textContent = Math.round(daten[i0].breit + (daten[i1].breit - daten[i0].breit) * f);
    const nah = Math.round(fp);
    if (nah !== vorn) { vorn = nah; keile.forEach((k, i) => k.classList.toggle('vorn', i === nah)); const d = daten[nah]; $('#fa-titel').textContent = d.titel; $('#fa-daten').textContent = d.daten; $('#fa-preis').textContent = d.preis; }
}
$$('.keil button').forEach(k => k.addEventListener('click', () => {
    const i = +k.dataset.keil, weit = fa.offsetHeight - innerHeight;
    if (i === vorn || weit < 50) daten[i].knopf.click(); else scrollTo({ top: fa.offsetTop + weit * i / (keile.length - 1), behavior: 'smooth' });
}));
$('#fa-gross').addEventListener('click', () => daten[vorn].knopf.click());
addEventListener('resize', faMessen); addEventListener('load', faMessen);
if (!ruhig) addEventListener('scroll', () => requestAnimationFrame(faMalen), { passive: true });
faMessen();
window.faecher = () => ({ vorn, p: +fp.toFixed(2), radius: Math.round(fR), zahl: $('#fa-zahl').textContent, titel: $('#fa-titel').textContent });

// ---- Große Ansicht ----
const gross = $('#gross'), wahl = $('#bild-wahl'); let offen = null;
$$('.haengt').forEach(k => k.addEventListener('click', () => {
    const w = k.closest('.werk'), t = $('h3', w).textContent, b = $('img', k), ps = $$('.schild p', w), weg = w.classList.contains('verkauft');
    offen = { titel: t, weg }; $('#gross-bild').src = b.getAttribute('src').replace('-1000', ''); $('#gross-bild').alt = b.alt; $('#gross-bild').height = b.height;
    $('#gross-titel').textContent = t; $('#gross-daten').textContent = ps[0].textContent; $('#gross-preis').textContent = ps[1].textContent; $('#gross-preis').classList.toggle('weg', weg);
    $('#gross-frage').textContent = weg ? 'Ähnliches Bild in Auftrag geben' : 'Dieses Bild anfragen'; gross.showModal();
}));
$('#gross-zu').addEventListener('click', () => gross.close());
gross.addEventListener('click', e => { if (e.target === gross) gross.close(); });
$('#gross-frage').addEventListener('click', () => { wahl.value = offen.weg ? 'Auftragsbild' : offen.titel; gross.close(); });

// ---- Anfrage ----
const anfrage = $('#anfrage-form');
anfrage.addEventListener('submit', e => { e.preventDefault(); const gut = anfrage.elements.name.value.trim().length > 1 && anfrage.elements.telefon.value.replace(/\D/g, '').length > 5; $('#anfrage-fehler').hidden = gut; $('#anfrage-ok').hidden = !gut; if (gut) $('#anfrage-ok').focus(); });
