'use strict';
(() => {
const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement;
const klemm = v => Math.max(0, Math.min(1, v)), teil = (t, a, b) => klemm((t - a) / (b - a)), weich = t => t * t * (3 - 2 * t);
const euro = n => n.toFixed(2).replace('.', ',') + ' €';
const mach = (tag, kl, text) => { const e = document.createElement(tag); if (kl) e.className = kl; if (text != null) e.textContent = text; return e; };

// ---- Auftakt: Bohnen fallen und legen den Namen ----
const c = $('#bohnen'), g = c.getContext('2d'), name = $('#name');
if (!ruhig) {
    root.classList.add('dunkel', 'auftakt-laeuft');
    let W, H, bohnen = [], t0 = 0, letzt = 0, stufe = 0; const foto = new Image(); foto.src = '/muster/kaffeeroesterei/bilder/bohnen-1000.webp';
    const baue = () => {
        const d = Math.min(devicePixelRatio || 1, 2); W = c.clientWidth; H = c.clientHeight; c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
        const o = document.createElement('canvas'); o.width = W; o.height = H; const x = o.getContext('2d'), st = getComputedStyle(name), r = name.getBoundingClientRect(), cr = c.getBoundingClientRect();
        x.font = `600 ${st.fontSize} Archivo`; if ('letterSpacing' in x) x.letterSpacing = st.letterSpacing; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(name.textContent, r.left - cr.left + r.width / 2, r.top - cr.top + r.height / 2 + parseFloat(st.fontSize) * .03);
        const p = x.getImageData(0, 0, W, H).data, s = W < 600 ? 7 : 10; bohnen = [];
        for (let y = 0; y < H; y += s) for (let xx = (y / s % 2) * s / 2; xx < W; xx += s) if (p[((y | 0) * W + (xx | 0)) * 4 + 3] > 128) bohnen.push({ zx: xx, zy: y, x: xx + (Math.random() - .5) * 90, y: -20 - Math.random() * H * .6, a: Math.random() * .9, d: .7 + Math.random() * .5, w: Math.random() * 6.3, vx: (Math.random() - .5) * 160, vy: -Math.random() * 120, n: Math.random() * 6 | 0, r: s * .62 });
    };
    const los = () => { if (!t0) { baue(); t0 = performance.now() / 1000 + .2; } };
    Promise.all([document.fonts.load('600 100px Archivo'), $('#szene').decode()]).then(los, los); setTimeout(los, 2500);
    const bild = jetzt => {
        const z = jetzt / 1000, dt = Math.min(.05, z - letzt); letzt = z; if (!t0 || z < t0) return requestAnimationFrame(bild); const t = z - t0;
        g.clearRect(0, 0, W, H); let lebt = 0;
        for (const b of bohnen) {
            let x, y, al = 1;
            if (t < 2.5) { const k = teil(t, b.a, b.a + b.d), e = 1 - Math.pow(1 - k, 3); x = b.x + (b.zx - b.x) * e; y = b.y + (b.zy - b.y) * e + Math.sin(k * Math.PI) * -14 * (1 - k); b.px = x; b.py = y; }
            else { b.vy += 900 * dt; b.px += b.vx * dt; b.py += b.vy * dt; b.w += dt * 5; x = b.px; y = b.py; al = 1 - teil(t, 2.6, 3.5); }
            if (y > H + 10 || al <= 0) continue; lebt++;
            g.save(); g.translate(x, y); g.rotate(b.w); g.globalAlpha = al; if (foto.complete && foto.naturalWidth) { const z = foto.naturalWidth / 6, k = b.r * 2.9; g.drawImage(foto, b.n * z, 0, z, foto.naturalHeight, -k / 2, -k / 2 * foto.naturalHeight / z, k, k * foto.naturalHeight / z); } g.restore();
        }
        // 2,0 s: der Name steht in Schrift da, die Bohnen fallen ab, dann geht das Licht an
        if (t > 2.0 && stufe < 1) { stufe = 1; name.classList.add('da'); }
        if (t > 2.8 && stufe < 2) { stufe = 2; name.classList.add('weg'); }
        if (t > 3.2 && stufe < 3) { stufe = 3; root.classList.remove('dunkel'); }
        if (t > 3.9 && stufe < 4) { stufe = 4; kopfAn(); }
        if (t < 4 || lebt) requestAnimationFrame(bild); else g.clearRect(0, 0, W, H);
    };
    requestAnimationFrame(bild);
    window.auftakt = () => ({ bohnen: bohnen.length, stufe });
}
let fertig = ruhig; const kopfAn = () => { fertig = true; root.classList.remove('auftakt-laeuft'); };

// ---- Die Woche: die Kamera fährt beim Scrollen durch drei Bilder ----
const film = $('#film'), kap = $$('.kapitel'), fb = $$('.film .bilder img');
if (!ruhig) {
    root.classList.add('film-an');
    const zeig = () => {
        const r = film.getBoundingClientRect(), p = klemm(-r.top / (r.height - innerHeight)) * 3;
        fb.forEach((b, k) => { const l = p - k, an = k === 0 ? 1 - teil(l, .88, 1.08) : k === 2 ? teil(l, -.12, .08) : Math.min(teil(l, -.12, .08), 1 - teil(l, .88, 1.08)), rand = Math.max(teil(-l, -.1, .12), teil(l, .85, 1.1));
            b.style.opacity = an; b.style.transform = `scale(${1.06 + klemm(l) * .2}) translate3d(${(l - .5) * -2.5}%,0,0)`; b.style.filter = rand > .02 && an > 0 ? `blur(${(rand * 12).toFixed(1)}px)` : 'none'; });
        kap.forEach((a, k) => { const l = p - k, an = Math.min(teil(l, .04, .22), k === 2 ? 1 : 1 - teil(l, .74, .9)); a.style.opacity = an; a.style.transform = `translate3d(0,${((.5 - klemm(l)) * 16).toFixed(2)}vh,0)`; a.style.visibility = an > 0 ? 'visible' : 'hidden'; });
        film.dataset.kapitel = Math.min(2, p | 0);
    };
    addEventListener('scroll', zeig, { passive: true }); addEventListener('resize', zeig); zeig();
}

// ---- Regal: sechs Tüten nebeneinander, die gewählte steht vorn in der Mitte ----
const KAFFEE = [
    { id: 'fruehschicht', name: 'Frühschicht', art: 'Espresso, dunkel geröstet', text: 'Brasilien und ein wenig Indien. Schmeckt nach gerösteten Haselnüssen und Kakao, mit dicker Crema.', herkunft: 'Brasilien, Indien', passt: 'Siebträger, Herdkanne', roest: 'dunkel', chargen: 4, preis: 8.9, tb: '#b3391f', tf: '#fbeede', tp: '#f3c64b' },
    { id: 'lechkiesel', name: 'Lechkiesel', art: 'Filterkaffee, hell geröstet', text: 'Aus Guji in Äthiopien. Leicht und blumig, erinnert an Jasmin und reifen Pfirsich.', herkunft: 'Äthiopien, Guji', passt: 'Handfilter, Filtermaschine', roest: 'hell', chargen: 2, preis: 11.9, tb: '#d9d2c2', tf: '#1c1712', tp: '#3f7f8c' },
    { id: 'hausmarke', name: 'Hausmarke', art: 'Caffè Crema, mittel geröstet', text: 'Unser Kaffee für jeden Tag aus Huila in Kolumbien. Karamell, rote Äpfel und wenig Säure.', herkunft: 'Kolumbien, Huila', passt: 'Vollautomat, Stempelkanne', roest: 'mittel', chargen: 5, preis: 9.4, tb: '#e2a02f', tf: '#1c1712', tp: '#17110c' },
    { id: 'nachtzug', name: 'Nachtzug', art: 'Entkoffeiniert, mittel geröstet', text: 'Aus Chiapas in Mexiko, mit Wasser entkoffeiniert. Mandel und Honig, auch abends um zehn.', herkunft: 'Mexiko, Chiapas', passt: 'Alle Zubereitungen', roest: 'mittel', chargen: 1, preis: 9.9, tb: '#1f3a4d', tf: '#f3eadb', tp: '#e8d9a8' },
    { id: 'hochofen', name: 'Hochofen', art: 'Espresso, sehr dunkel geröstet', text: 'Sumatra mit einem Fünftel Robusta. Kräftig und bitter wie in einer Bar in Neapel, viel Schokolade.', herkunft: 'Sumatra, Uganda', passt: 'Siebträger, Herdkanne', roest: 'sehr dunkel', chargen: 2, preis: 8.4, tb: '#221a15', tf: '#f3eadb', tp: '#ef6a3a' },
    { id: 'erntedank', name: 'Erntedank', art: 'Einzellage, hell geröstet', text: 'Eine einzelne Farm am Mount Kenya, nur im Winter. Schwarze Johannisbeere und Grapefruit.', herkunft: 'Kenia, Nyeri', passt: 'Handfilter', roest: 'hell', chargen: 1, preis: 13.4, tb: '#5f7a3a', tf: '#fbf3e2', tp: '#f1d9c9' }
];
const N = KAFFEE.length, ring = $('#ring'), buehne = $('#buehne'), tueten = [];
const dienstag = (() => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 5) % 7)); return 'Dienstag, ' + d.toLocaleDateString('de-DE', { day: 'numeric', month: 'long' }); })();
KAFFEE.forEach((k, i) => {
    const b = mach('button', 'tuete'); b.type = 'button'; b.setAttribute('aria-label', k.name + ', ' + k.art); b.style.setProperty('--tb', k.tb); b.style.setProperty('--tf', k.tf); b.style.setProperty('--tp', k.tp);
    const v = mach('i', 'v'); v.append(mach('span', 'haus', 'Röstgut'), mach('span', 'wort', k.name), mach('span', 'sorte', k.art + ', 250 g'), mach('span', 'punkt'));
    const foto = new Image(); foto.src = '/muster/kaffeeroesterei/bilder/tuete-1000.webp'; foto.alt = ''; foto.draggable = false;
    b.append(mach('i', 'farbe'), foto, v); ring.append(b); tueten.push(b);
    b.addEventListener('click', () => { if (!gezogen) waehle(i); });
});
let wahl = 0, dreh = 0, gezogen = false;
const schritt = () => parseFloat(getComputedStyle(buehne).getPropertyValue('--tw')) * .86;
const stell = () => { const S = schritt(); tueten.forEach((b, i) => { let d = i - dreh / (360 / N); d = (((d + N / 2) % N) + N) % N - N / 2; const a = Math.abs(d); b.style.transform = `translateX(${d * S}px) scale(${1 - Math.min(a, 3) * .15})`; b.style.zIndex = 10 - Math.round(a * 2); b.style.opacity = a > 2.6 ? 0 : 1; b.style.filter = `brightness(${1 - Math.min(a, 3) * .2})`; b.tabIndex = i === wahl ? 0 : -1; }); };
const menge = () => +$('input[name=menge]:checked').value, preisVon = (k, m) => m === 1000 ? Math.round(k.preis * 3.6 * 10) / 10 : k.preis;
function blatt() { const k = KAFFEE[wahl]; $('#k-name').textContent = k.name; $('#k-art').textContent = k.art; $('#k-text').textContent = k.text; $('#k-herkunft').textContent = k.herkunft; $('#k-passt').textContent = k.passt; $('#k-datum').textContent = dienstag; $('#k-preis').textContent = euro(preisVon(k, menge())); $('#nummer').textContent = (wahl + 1) + ' von ' + N; buehne.dataset.wahl = k.id; zeilen.forEach((z, i) => z.classList.toggle('an', i === wahl)); balkenZu(wahl); }
function waehle(i) { const ziel = ((i % N) + N) % N, jetzt = Math.round(dreh / (360 / N)); let schritt = ziel - (((jetzt % N) + N) % N); if (schritt > N / 2) schritt -= N; if (schritt < -N / 2) schritt += N; dreh = (jetzt + schritt) * 360 / N; wahl = ziel; stell(); blatt(); }
$('#weiter').addEventListener('click', () => waehle(wahl + 1)); $('#zurueck').addEventListener('click', () => waehle(wahl - 1));
buehne.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { waehle(wahl + 1); tueten[wahl].focus(); } if (e.key === 'ArrowLeft') { waehle(wahl - 1); tueten[wahl].focus(); } });
let px = 0, start = 0, greift = false;
buehne.addEventListener('pointerdown', e => { greift = true; gezogen = false; px = e.clientX; start = dreh; });
addEventListener('pointermove', e => { if (!greift) return; const dx = e.clientX - px; if (Math.abs(dx) > 6 && !gezogen) { gezogen = true; ring.classList.add('zieht'); } if (gezogen) { dreh = start - dx * .3; stell(); } });
addEventListener('pointerup', () => { if (!greift) return; greift = false; if (gezogen) { ring.classList.remove('zieht'); waehle(Math.round(dreh / (360 / N))); setTimeout(() => { gezogen = false; }, 0); } });
$$('input[name=menge]').forEach(r => r.addEventListener('change', blatt)); addEventListener('resize', stell);

// ---- Röstplan ----
const liste = $('#liste'), balken = $('#balken'), zeilen = KAFFEE.map((k, i) => { const a = mach('a', 'zeile'); a.href = '#regal'; [k.name, k.herkunft, k.roest, k.chargen + (k.chargen === 1 ? ' Charge' : ' Chargen'), euro(k.preis)].forEach(t => a.append(mach('span', '', t))); a.addEventListener('click', () => waehle(i)); a.addEventListener('pointerenter', () => balkenZu(i)); a.addEventListener('focus', () => balkenZu(i)); liste.append(a); return a; });
function balkenZu(i) { const z = zeilen[i]; if (!z) return; balken.style.opacity = 1; balken.style.height = z.offsetHeight + 'px'; balken.style.transform = `translateY(${z.offsetTop}px)`; zeilen.forEach((x, j) => x.classList.toggle('an', j === i)); }
liste.addEventListener('pointerleave', () => balkenZu(wahl));

// ---- Warenkorb ----
const korb = $('#korb'), kk = $('#korb-knopf'), inhalt = [];
const auf = an => { korb.hidden = !an; kk.setAttribute('aria-expanded', an); if (an) $('#korb-zu').focus(); else kk.focus(); };
kk.addEventListener('click', () => auf(korb.hidden)); $('#korb-zu').addEventListener('click', () => auf(false)); addEventListener('keydown', e => { if (e.key === 'Escape' && !korb.hidden) auf(false); });
function korbNeu() {
    const ul = $('#posten'); ul.textContent = ''; let waren = 0, stueck = 0;
    inhalt.forEach((p, i) => { waren += p.preis * p.zahl; stueck += p.zahl; const li = mach('li'); li.append(mach('b', '', p.zahl + ' × ' + p.name), mach('span', 'preis', euro(p.preis * p.zahl)), mach('span', '', (p.menge === 1000 ? '1 kg' : '250 g') + ', ' + p.mahl)); const x = mach('button', '', 'Entfernen'); x.type = 'button'; x.setAttribute('aria-label', p.name + ' entfernen'); x.addEventListener('click', () => { inhalt.splice(i, 1); korbNeu(); }); li.append(x); ul.append(li); });
    const frei = waren >= 35, versand = stueck && !frei ? 4.9 : 0;
    $('#korb-zahl').textContent = stueck; $('#korb-leer').hidden = stueck > 0; $('#summe').textContent = euro(waren + versand); $('#bestellen').disabled = !stueck; $('#korb-ok').hidden = true;
    $('#versand-text').textContent = frei ? 'Der Versand geht auf uns' : 'Noch ' + euro(35 - waren) + ' bis zum kostenlosen Versand' + (stueck ? ', sonst 4,90 €' : ''); $('#versand-stand').style.transform = `scaleX(${Math.min(1, waren / 35)})`;
}
$('#rein').addEventListener('click', () => { const k = KAFFEE[wahl], m = menge(), mahl = $('input[name=mahl]:checked').value, da = inhalt.find(p => p.id === k.id && p.menge === m && p.mahl === mahl); if (da) da.zahl++; else inhalt.push({ id: k.id, name: k.name, menge: m, mahl, preis: preisVon(k, m), zahl: 1 }); korbNeu(); kk.classList.remove('zuckt'); void kk.offsetWidth; kk.classList.add('zuckt'); $('#rein').textContent = 'Liegt im Warenkorb'; setTimeout(() => { $('#rein').textContent = 'In den Warenkorb'; }, 1400); });
$('#bestellen').addEventListener('click', () => { $('#korb-ok').hidden = false; $('#korb-ok').focus(); });

stell(); blatt(); korbNeu(); if (ruhig) $('#name').hidden = true;
addEventListener('scroll', () => { if (fertig) root.classList.toggle('auftakt-laeuft', false); }, { passive: true });

const form = $('#anfrage-form');
form.addEventListener('submit', e => { e.preventDefault(); const ok = form.elements.name.value.trim() && form.elements.telefon.value.trim(); $('#anfrage-fehler').hidden = !!ok; $('#anfrage-ok').hidden = !ok; if (ok) $('#anfrage-ok').focus(); });
})();
