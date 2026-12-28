'use strict';
(() => {
const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement;
const klemm = v => Math.max(0, Math.min(1, v)), teil = (t, a, b) => klemm((t - a) / (b - a));
const brett = $('#brett'), brand = $('#brand'), c = $('#spaene'), g = c.getContext('2d');
const bs = [...brand.textContent].map(z => { const s = document.createElement('span'); s.className = 'b'; s.textContent = z; return s; }); brand.textContent = ''; brand.append(...bs);

// ---- Auftakt: hobeln, einbrennen, Brett rückt nach oben ----
function ende() { brett.style.setProperty('--h', '100%'); brett.style.setProperty('--ho', 0); bs.forEach(b => { b.className = 'b fest'; }); brett.classList.add('oben'); root.classList.remove('weich'); }
if (ruhig) ende();
else {
    root.classList.add('weich', 'auftakt-laeuft');
    let W, H; const masse = () => { const d = Math.min(devicePixelRatio || 1, 2); W = c.clientWidth; H = c.clientHeight; c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); }; masse(); addEventListener('resize', masse);
    const spaene = [], span = new Image(); span.src = '/muster/schreinerei/bilder/spaene-1000.webp'; let t0 = 0, letzt = 0, zu = false;
    const los = () => { if (!t0) t0 = performance.now() / 1000 + .3; };
    Promise.all([document.fonts.load('100px Fraunces'), $('.roh').decode()]).then(los, los); setTimeout(los, 2500);
    const bild = jetzt => {
        const z = jetzt / 1000, dt = Math.min(.05, z - letzt); letzt = z; if (!t0 || z < t0) return requestAnimationFrame(bild); const t = z - t0;
        // 0–1,5 s: der Hobel zieht von links nach rechts
        const h = teil(t, 0, 1.5), hx = h * h * (3 - 2 * h);
        brett.style.setProperty('--h', hx * 100 + '%'); brett.style.setProperty('--ho', h > 0 && h < 1 ? 1 : 0);
        if (h > 0 && h < 1) for (let i = 0; i < 3; i++) spaene.push({ x: hx * W, y: Math.random() * H, vx: 60 + Math.random() * 220, vy: -120 - Math.random() * 160, w: Math.random() * 6.3, dw: (Math.random() - .5) * 14, r: 6 + Math.random() * 12, l: 0, d: .9 + Math.random() * .9, n: Math.random() * 6 | 0 });
        g.clearRect(0, 0, W, H);
        for (let i = spaene.length - 1; i >= 0; i--) { const s = spaene[i]; s.l += dt; if (s.l > s.d) { spaene.splice(i, 1); continue; } s.vy += 520 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.w += s.dw * dt; g.save(); g.translate(s.x, s.y); g.rotate(s.w); g.globalAlpha = Math.min(1, (s.d - s.l) * 3); if (span.complete && span.naturalWidth) { const z = span.naturalWidth / 6, k = s.r * 3.2; g.drawImage(span, s.n * z, 0, z, span.naturalHeight, -k / 2, -k / 2 * span.naturalHeight / z, k, k * span.naturalHeight / z); } g.restore(); }
        // 1,6–3,0 s: der Name wird Buchstabe für Buchstabe eingebrannt
        bs.forEach((b, i) => { const a = 1.6 + i * .16; b.className = 'b' + (t > a + .45 ? ' fest' : t > a ? ' glimmt' : ''); });
        // danach rückt das Brett nach oben und die Seite kommt
        if (t > 3.6 && !zu) { zu = true; brett.classList.add('oben'); root.classList.remove('weich'); }
        if (t < 5 || spaene.length) requestAnimationFrame(bild); else g.clearRect(0, 0, W, H);
    };
    requestAnimationFrame(bild);
}
const kopfAn = () => root.classList.toggle('auftakt-laeuft', $('#auftakt').getBoundingClientRect().bottom > 120);
addEventListener('scroll', kopfAn, { passive: true }); kopfAn();

// ---- Tisch zusammenstellen ----
const HOLZ = { eiche: ['Eiche', 13.2, 7, 'Eiche ist hart, verzeiht viel und dunkelt mit den Jahren honigfarben nach.'], nussbaum: ['Nussbaum', 19.6, 9, 'Nussbaum ist dunkel und lebhaft gemasert. Er wird mit den Jahren etwas heller und wärmer.'], esche: ['Esche', 11.8, 7, 'Esche ist fast weiß, zäh und elastisch. Sie passt in helle Räume und bleibt lange hell.'], kirsche: ['Kirsche', 16.4, 8, 'Kirsche beginnt lachsfarben und wird im Licht in zwei Jahren tief rotbraun.'] };
const laenge = $('#laenge'), euro = n => n.toLocaleString('de-DE') + ' €';
function tisch() {
    const h = $('input[name=holz]:checked').value, [name, satz, wochen, text] = HOLZ[h], l = +laenge.value;
    $$('#tisch-bilder img').forEach(b => b.classList.toggle('da', b.dataset.h === h));
    $('#holz-text').textContent = text; $('#laenge-zahl').textContent = l; $('#mass-zahl').textContent = l + ' cm';
    $('#mass-strich').style.setProperty('--mb', 34 + (l - 160) / 140 * 46 + '%');
    $('#plaetze').textContent = l < 190 ? 6 : l < 250 ? 8 : l < 290 ? 10 : 12;
    $('#lieferzeit').textContent = wochen + (l > 260 ? 1 : 0) + ' Wochen';
    const preis = Math.round((580 + l * satz) / 10) * 10; $('#preis').textContent = euro(preis);
    $('#tisch-bilder').dataset.holz = h; $('#vorhaben').value = `Esstisch ${name}, ${l} cm, ${euro(preis)}`;
}
$$('input[name=holz]').forEach(r => r.addEventListener('change', tisch)); laenge.addEventListener('input', tisch); tisch();

// ---- Gezinkte Ecke: zwei Fotos derselben Ecke, der Regler zieht sie auseinander ----
const eZu = $('#ecke-zu'), eAuf = $('#ecke-auf'); let zug = 0;
const stell = () => { const k = zug / 100, w = k * k * (3 - 2 * k); eZu.style.opacity = 1 - w; eAuf.style.opacity = w; eZu.style.transform = `scale(${1 + w * .05})`; eAuf.style.transform = `scale(${.95 + w * .05})`; };
$('#zug').addEventListener('input', e => { zug = +e.target.value; stell(); }); stell();
window.zinken = () => ({ zug });

const form = $('#anfrage-form');
form.addEventListener('submit', e => { e.preventDefault(); const ok = form.elements.name.value.trim() && form.elements.telefon.value.trim(); $('#anfrage-fehler').hidden = !!ok; $('#anfrage-ok').hidden = !ok; if (ok) $('#anfrage-ok').focus(); });
})();
