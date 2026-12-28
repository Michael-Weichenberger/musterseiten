// Musterseite Immobilien: Auftakt mit Wort hinter dem Haus, Suche, Zahlen, Rechner, Team
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, klemm = v => Math.min(1, Math.max(0, v)), geld = n => Math.round(n).toLocaleString('de-DE');

// ---- Menü am Handy ----
const menue = $('#menue'), nav = $('#nav');
menue.addEventListener('click', () => { const o = nav.classList.toggle('offen'); menue.setAttribute('aria-expanded', o); });
nav.addEventListener('click', () => { nav.classList.remove('offen'); menue.setAttribute('aria-expanded', 'false'); });

// ---- Auftakt: das Wort steht zwischen Himmel und Haus und wandert beim Scrollen ----
if (!ruhig) {
    root.classList.add('lebt');
    const riese = $('#riese'), turm = $('#turm'), luft = $('#luft'), buehne = $('#buehne'); let wartet = false;
    const start = () => { root.classList.add('da'); setTimeout(() => { root.classList.add('los'); malen(); }, 1500); };
    turm.complete ? requestAnimationFrame(start) : (turm.addEventListener('load', start), setTimeout(start, 2500));
    function malen() {
        wartet = false; if (!root.classList.contains('los')) return;
        const p = klemm(scrollY / (buehne.offsetHeight * .9));
        riese.style.transform = `translateY(${-p * 16}%) scale(${1 + p * .16})`;
        turm.style.transform = `translate(-50%,${p * 7}%) scale(${1 + p * .1})`;
        luft.style.transform = `translateY(${p * 3}%) scale(${1 + p * .05})`;
    }
    addEventListener('scroll', () => { if (!wartet) { wartet = true; requestAnimationFrame(malen); } }, { passive: true });
    // Karten, Balken und Zahlen kommen, wenn sie ins Bild laufen
    const zaehl = e => { const z = +e.dataset.ziel, t0 = performance.now(); const lauf = t => { const k = klemm((t - t0) / 1100), w = 1 - Math.pow(1 - k, 3); e.textContent = geld(z * w); if (k < 1) requestAnimationFrame(lauf); }; requestAnimationFrame(lauf); };
    const io = new IntersectionObserver(es => es.forEach(x => { if (!x.isIntersecting) return; io.unobserve(x.target); const e = x.target; if (e.classList.contains('haus')) e.classList.remove('wartet'); else { e.classList.add('zeigt'); zaehl($('[data-ziel]', e)); } }), { threshold: .25 });
    $$('.haus').forEach((h, i) => { h.classList.add('wartet'); h.style.transitionDelay = (i % 3) * 90 + 'ms'; io.observe(h); });
    $$('.zahl').forEach(z => io.observe(z));
}
$$('.balken i').forEach(b => { b.style.height = b.dataset.h + '%'; });

// ---- Suche: filtert die Angebote ----
const such = $('#such-form'), haeuser = $$('#haeuser .haus');
function suchen() {
    const f = such.elements, art = f.art.value, ort = f.ort.value, preis = +f.preis.value, zimmer = +f.zimmer.value; let n = 0;
    for (const h of haeuser) { const d = h.dataset, passt = (!art || d.art === art) && (!ort || d.ort === ort) && (!preis || +d.preis <= preis) && +d.zimmer >= zimmer; h.hidden = !passt; if (passt) { n++; h.classList.remove('wartet'); } }
    $('#treffer').textContent = n === 1 ? '1 von 6 Angeboten passt' : `${n} von 6 Angeboten passen`; $('#leer').hidden = n > 0;
}
such.addEventListener('change', suchen);
such.addEventListener('submit', e => { e.preventDefault(); suchen(); $('#angebote').scrollIntoView({ behavior: ruhig ? 'auto' : 'smooth' }); });

// ---- Wertermittlung ----
const rf = $('#rechner-form');
function rechnen() {
    const m = +$('#flaeche').value, qm = 4300 * +rf.elements.lage.value * +rf.elements.zustand.value, mitte = m * qm, r = v => Math.round(v / 10000) * 10000;
    $('#flaeche-wert').textContent = m + ' m²'; $('#spanne').textContent = `${geld(r(mitte * .93))} bis ${geld(r(mitte * 1.07))} €`; $('#je-qm').textContent = geld(Math.round(qm / 10) * 10) + ' €';
}
rf.addEventListener('input', rechnen); rf.addEventListener('submit', e => e.preventDefault()); rechnen();

// ---- Team: die Person in der Mitte steht groß ----
const leute = $('#leute');
function drehen(vor) {
    const tun = () => { vor ? leute.append(leute.firstElementChild) : leute.prepend(leute.lastElementChild); leute.classList.remove('dreht'); };
    if (ruhig) return tun(); leute.classList.add('dreht'); setTimeout(tun, 260);
}
$('#weiter').addEventListener('click', () => drehen(true)); $('#zurueck').addEventListener('click', () => drehen(false));

// ---- Anfrage ----
const form = $('#anfrage-form');
form.addEventListener('submit', e => { e.preventDefault(); const gut = form.elements.name.value.trim().length > 1 && form.elements.telefon.value.replace(/\D/g, '').length > 5; $('#anfrage-fehler').hidden = gut; $('#anfrage-ok').hidden = !gut; if (gut) $('#anfrage-ok').focus(); });
