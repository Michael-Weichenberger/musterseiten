'use strict';
(() => {
const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement;
const klemm = v => Math.max(0, Math.min(1, v)), sanft = x => 1 - Math.pow(1 - x, 3), teil = (t, a, b) => klemm((t - a) / (b - a));
root.classList.add('auftakt-laeuft'); if (!ruhig) root.classList.add('weich');

// Überschrift und Name in Buchstaben zerlegen, Wörter bleiben zusammen
function zerlege(el) {
    const woerter = el.textContent.split(' '), alle = []; el.setAttribute('aria-label', el.textContent); el.textContent = '';
    woerter.forEach((w, i) => { const g = document.createElement('span'); g.className = 'wortgruppe'; g.setAttribute('aria-hidden', 'true'); [...w].forEach(z => { const b = document.createElement('span'); b.className = 'b'; b.textContent = z; g.append(b); alle.push(b); }); el.append(g); if (i < woerter.length - 1) el.append(' '); });
    return alle;
}
const titel = zerlege($('#titel')), nameB = zerlege($('#name .wort')); $('#name .wort').removeAttribute('aria-label');
const auftakt = $('#auftakt'), r2 = $('.r2'), ort = $('.ort'), weiter = $('.weiter'), knopf = $('#glutknopf'), flamme = $('#name svg'), wort = $('#name .wort'), kopf = $('#kopf');
const c = $('#funken'), g = c.getContext('2d'); let W = 0, H = 0, funken = [];
function masse() { const d = Math.min(devicePixelRatio || 1, 2); W = c.clientWidth; H = c.clientHeight; c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); }
masse(); addEventListener('resize', masse);

// Buchstabe glüht auf: kommt von unten, erst orange und unscharf, dann hell
function glueh(b, q) {
    if (q >= 1) { b.style.cssText = 'opacity:1'; return; }
    const r = 1 - sanft(q); b.style.opacity = Math.pow(q, 1.2); b.style.transform = `translateY(${r * .5}em) rotate(${r * 6}deg)`; b.style.filter = q > 0 ? `blur(${r * 3}px)` : ''; b.style.color = q < .75 ? '#f7a24a' : '';
}
// Funkenflug: ein Funke zieht von rechts herein, einmal um den Knopf und zündet ihn
function weg(q) {
    const a = auftakt.getBoundingClientRect(), k = knopf.getBoundingClientRect(), x0 = k.left - a.left, y0 = k.top - a.top, w = k.width, h = k.height, R = h / 2;
    if (q < .45) { const u = q / .45, sx = W * .78, sy = H * .58, zx = x0 + w - R, zy = y0 + h; return [sx + (zx - sx) * sanft(u), sy + (zy - sy) * u + Math.sin(u * 3.14) * -H * .16]; }
    const u = (q - .45) / .55, gerade = w - 2 * R, bogen = Math.PI * R, U = 2 * gerade + 2 * bogen; let s = u * U;
    if (s < gerade) return [x0 + w - R - s, y0 + h]; s -= gerade;
    if (s < bogen) { const w1 = Math.PI / 2 + s / R; return [x0 + R + Math.cos(w1) * R, y0 + R + Math.sin(w1) * R]; } s -= bogen;
    if (s < gerade) return [x0 + R + s, y0]; s -= gerade;
    const w2 = -Math.PI / 2 + s / R; return [x0 + w - R + Math.cos(w2) * R, y0 + R + Math.sin(w2) * R];
}
const spur = [];
function neuerFunke(x, y, kraft) { funken.push({ x, y, vx: (Math.random() - .5) * 26 * kraft, vy: -(18 + Math.random() * 60) * kraft, l: 0, d: 1.2 + Math.random() * 2.6, r: .8 + Math.random() * 1.8, p: Math.random() * 6.3 }); }
function korn(x, y, r, a) { if (a <= .01) return; const v = g.createRadialGradient(x, y, 0, x, y, r * 4); v.addColorStop(0, `rgba(255,236,190,${a})`); v.addColorStop(.25, `rgba(247,162,74,${a * .8})`); v.addColorStop(1, 'rgba(229,106,44,0)'); g.fillStyle = v; g.beginPath(); g.arc(x, y, r * 4, 0, 6.3); g.fill(); }

// Wo die Feuertür im Bild sitzt (61,5 % / 50 % des Fotos), umgerechnet auf den sichtbaren Ausschnitt
function feuerOrt() { const m = Math.max(W / 2000, H / 1125), bw = 2000 * m, bh = 1125 * m, [px, py] = getComputedStyle(r2).objectPosition.split(' ').map(parseFloat); return [(W - bw) * px / 100 + bw * .615, (H - bh) * py / 100 + bh * .5]; }
let t0 = 0, letzt = 0, fertig = ruhig;
const starten = () => { if (!t0) t0 = performance.now() / 1000 + .35; };
if (ruhig) { r2.style.opacity = 1; flamme.style.opacity = 1; wort.style.setProperty('--s', 1); knopf.classList.add('heiss'); }
else { Promise.all([document.fonts.load('60px Newsreader'), $('.r1').decode()]).then(starten, starten); setTimeout(starten, 2500); requestAnimationFrame(bild); }

function bild(jetzt) {
    requestAnimationFrame(bild); const z = jetzt / 1000, dt = Math.min(.05, z - letzt); letzt = z; if (!t0 || z < t0) return; const t = window.testZeit ?? z - t0;
    const sichtbar = auftakt.getBoundingClientRect().bottom > 0;
    if (!fertig) {
        ort.style.opacity = teil(t, 0, .6);
        titel.forEach((b, i) => glueh(b, teil(t, .15 + i * .045, .6 + i * .045)));
        const q = teil(t, 1.2, 2.5);
        if (q > 0 && q < 1) { const [x, y] = weg(q); spur.push({ x, y, l: 0 }); if (Math.random() < .7) neuerFunke(x, y, .45); }
        knopf.classList.toggle('gezogen', t > 2.3); knopf.classList.toggle('heiss', t > 2.55);
        // Name glüht oben herein, der Raum wird warm
        flamme.style.opacity = teil(t, 2.7, 3.2); flamme.style.transform = `scaleY(${.4 + .6 * sanft(teil(t, 2.7, 3.3))})`;
        nameB.forEach((b, i) => glueh(b, teil(t, 2.85 + i * .07, 3.35 + i * .07)));
        wort.style.setProperty('--s', sanft(teil(t, 3.5, 4.3)));
        r2.style.opacity = sanft(teil(t, 2.6, 4.4)); weiter.style.opacity = teil(t, 3.8, 4.5);
        if (t > 4.6) { fertig = true; root.classList.remove('weich'); [ort, weiter, r2].forEach(e => { e.style.opacity = 1; }); }
    }
    if (!sichtbar) return;
    // Funken steigen vom Feuerraum auf, sobald der Ofen brennt
    const brennt = fertig ? 1 : teil(t, 2.9, 4.2);
    if (brennt && Math.random() < dt * 26 * brennt) { const [fx, fy] = feuerOrt(); neuerFunke(fx + (Math.random() - .5) * W * .035, fy, 1); }
    g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
    for (let i = spur.length - 1; i >= 0; i--) { const s = spur[i]; s.l += dt; const a = 1 - s.l / .55; if (a <= 0) { spur.splice(i, 1); continue; } korn(s.x, s.y, 1.1 + a * 1.6, a * .9); }
    for (let i = funken.length - 1; i >= 0; i--) { const f = funken[i]; f.l += dt; if (f.l > f.d) { funken.splice(i, 1); continue; } f.vy *= 1 - dt * .5; f.x += (f.vx + Math.sin(z * 2.3 + f.p) * 14) * dt; f.y += f.vy * dt; korn(f.x, f.y, f.r, Math.sin(Math.PI * f.l / f.d) * .85); }
    g.globalCompositeOperation = 'source-over';
}
// Kopf: während des Auftakts steht der Name in der Mitte, beim Scrollen kommt die Leiste
const rolle = () => { const unten = auftakt.getBoundingClientRect().bottom; kopf.classList.toggle('fest', unten < 90); $('#name').style.opacity = unten < 90 ? 0 : ''; };
addEventListener('scroll', rolle, { passive: true }); rolle();

// ---- Ofen anheizen: zwölf Stunden in zwölf Sekunden ----
const ofen = $('#ofen'), regler = $('#stunde'), bilder = $$('#ofen-bilder img'), kWeg = $('#k-weg'), kPunkt = $('#k-punkt');
const PH = [
    [0, 'kalt', 'Der Ofen ist kalt', 'Vier Scheite Buche liegen im Feuerraum. Ein Streichholz genügt.'],
    [.25, 'feuer', 'Das Feuer brennt', 'Eineinhalb Stunden lang brennt das Holz hell und sauber ab. Die Hitze zieht durch die gemauerten Züge und lädt den Speicher.'],
    [2, 'glut', 'Die Glut reicht', 'Die Luftklappe ist zu, nachgelegt wird nicht mehr. Die Kacheln sind jetzt am wärmsten und strahlen in die ganze Stube.'],
    [8, 'morgen', 'Am Morgen noch warm', 'Das Feuer ist seit Stunden aus. Die Bank ist handwarm, die Stube hat über Nacht kaum ein Grad verloren.']];
const stuetz = (h, k) => { for (let i = 1; i < k.length; i++) if (h <= k[i][0]) { const q = (h - k[i - 1][0]) / (k[i][0] - k[i - 1][0]); return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * q * q * (3 - 2 * q); } return k.at(-1)[1]; };
const KACHEL = [[0, 19], [1, 52], [2.5, 78], [4, 72], [8, 49], [12, 34]], RAUM = [[0, 18], [1.5, 21], [3, 22.5], [8, 21.5], [12, 20.5]], HOLZ = [[0, 0], [.25, 0], [1.75, 8], [12, 8]];
const kx = h => 4 + h / 12 * 292, ky = v => 84 - (v - 15) / 70 * 78;
const pfad = bis => { let d = ''; for (let h = 0; h <= bis + .001; h += .25) d += (h ? 'L' : 'M') + kx(h).toFixed(1) + ' ' + ky(stuetz(h, KACHEL)).toFixed(1); return d; };
$('.k-grund').setAttribute('d', pfad(12));
function zeige(h) {
    const p = PH.filter(x => h >= x[0]).at(-1); ofen.dataset.phase = p[1];
    bilder.forEach(b => b.classList.toggle('da', b.dataset.p === p[1]));
    $('#phase-titel').textContent = p[2]; $('#phase-text').textContent = p[3];
    const min = Math.round(18 * 60 + h * 60) % 1440; $('#uhr').textContent = String(Math.floor(min / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0');
    $('#kachel-temp').textContent = Math.round(stuetz(h, KACHEL)); $('#raum-temp').textContent = stuetz(h, RAUM).toFixed(1).replace('.', ',').replace(',0', '');
    $('#holz').textContent = Math.round(stuetz(h, HOLZ)); $('#stunde-zahl').textContent = String(h).replace('.', ',');
    kWeg.setAttribute('d', pfad(h)); kPunkt.setAttribute('cx', kx(h)); kPunkt.setAttribute('cy', ky(stuetz(h, KACHEL)));
}
let lauf = 0;
regler.addEventListener('input', () => { cancelAnimationFrame(lauf); zeige(+regler.value); });
$('#anheizen').addEventListener('click', () => {
    cancelAnimationFrame(lauf); if (ruhig) { regler.value = 12; zeige(12); return; }
    const a = performance.now(); const schritt = j => { const h = Math.min(12, (j - a) / 1000); regler.value = h; zeige(Math.round(h * 4) / 4); if (h < 12) lauf = requestAnimationFrame(schritt); }; lauf = requestAnimationFrame(schritt);
});
zeige(0);
$('#glutknopf').addEventListener('click', () => setTimeout(() => $('#anheizen').click(), 900));

// Anfrage
const form = $('#anfrage-form');
form.addEventListener('submit', e => { e.preventDefault(); const ok = form.elements.name.value.trim() && form.elements.telefon.value.trim(); $('#anfrage-fehler').hidden = !!ok; $('#anfrage-ok').hidden = !ok; if (ok) $('#anfrage-ok').focus(); });
})();
