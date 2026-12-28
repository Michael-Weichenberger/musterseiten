// Musterseite Holzhausbau: Rundgang durch sechs Fotos beim Scrollen, Preisrechner, Formular
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, klemm = v => Math.min(1, Math.max(0, v)), weich = t => t * t * (3 - 2 * t), geld = n => Math.round(n).toLocaleString('de-DE');

// ---- Menü am Handy ----
const menue = $('#menue'), nav = $('#nav'), kopf = $('#kopf');
menue.addEventListener('click', () => { const o = nav.classList.toggle('offen'); menue.setAttribute('aria-expanded', o); kopf.classList.toggle('flaeche', o || !ueberFoto()); });
nav.addEventListener('click', () => { nav.classList.remove('offen'); menue.setAttribute('aria-expanded', 'false'); });

// ---- Rundgang: das Foto der Station wächst zur Tür hin, dahinter kommt der nächste Raum ----
const rundgang = $('#rundgang'), buehne = $('#buehne'), raeume = $$('.raum'), auftakt = $('#auftakt'), knoepfe = $$('#stationen button'), N = raeume.length - 1;
const ueberFoto = () => rundgang.getBoundingClientRect().bottom > 80;
let stand = -1;
function rundgangMalen() {
    const r = rundgang.getBoundingClientRect(), weg = r.height - innerHeight, pos = klemm(-r.top / weg) * N, k = Math.min(N - 1, Math.floor(pos)), t = weich(klemm((pos - k - .3) / .7));
    raeume.forEach((raum, i) => {
        let o = 0, s = 1;
        if (i === k) { o = 1 - klemm((t - .45) / .4); s = 1 + t * 1.7; }
        else if (i === k + 1) { o = klemm((t - .2) / .5); s = .82 + .18 * t; }
        raum.style.opacity = o; raum.style.transform = `scale(${s.toFixed(4)})`; raum.style.zIndex = i === k ? 2 : 1;
        raum.classList.toggle('da', (i === k && t < .12) || (i === k + 1 && t > .88));
    });
    auftakt.style.opacity = 1 - klemm(pos / .22); auftakt.style.transform = `translateY(${(-klemm(pos / .22) * 40).toFixed(1)}px)`; auftakt.style.pointerEvents = pos > .15 ? 'none' : '';
    const jetzt = Math.round(pos);
    if (jetzt !== stand) { stand = jetzt; buehne.dataset.raum = jetzt; knoepfe.forEach((b, i) => b.setAttribute('aria-current', i === jetzt)); }
}
if (!ruhig) {
    root.classList.add('lebt');
    knoepfe.forEach((b, i) => b.addEventListener('click', () => { const r = rundgang.getBoundingClientRect(); scrollTo({ top: r.top + scrollY + (r.height - innerHeight) * i / N + 2 }); }));
}
let wartet = false;
const beimScrollen = () => { if (wartet) return; wartet = true; requestAnimationFrame(() => { wartet = false; if (!ruhig) rundgangMalen(); if (!nav.classList.contains('offen')) kopf.classList.toggle('flaeche', !ueberFoto()); }); };
addEventListener('scroll', beimScrollen, { passive: true }); addEventListener('resize', beimScrollen); beimScrollen();
window.rundgang = () => ({ raum: buehne.dataset.raum, da: raeume.findIndex(r => r.classList.contains('da')) });

// ---- Preisrechner ----
const form = $('#haus-form');
function rechne() {
    const qm = +form.elements.flaeche.value, fertig = form.elements.stufe.value === 'fertig', keller = form.elements.keller.checked, proQm = fertig ? 2900 : 2150;
    const preis = Math.round((qm * proQm + (keller ? 68000 : 0)) / 1000) * 1000;
    $('#flaeche-wert').textContent = qm + ' m²'; $('#preis').textContent = geld(preis) + ' €'; $('#pro-qm').textContent = geld(proQm) + ' €';
    $('#preis-unter').textContent = `${qm} m², ${fertig ? 'schlüsselfertig' : 'Ausbauhaus'}, ${keller ? 'mit' : 'ohne'} Keller`;
    $('#rohbau').textContent = qm > 180 ? '5 Tagen' : '4 Tagen'; $('#einzug').textContent = (fertig ? 5 : 3) + (keller ? 1 : 0) + ' Monaten';
}
form.addEventListener('input', rechne); form.addEventListener('submit', e => e.preventDefault()); rechne();

// ---- Anfrage ----
const anfrage = $('#anfrage-form');
anfrage.addEventListener('submit', e => { e.preventDefault(); const gut = anfrage.elements.name.value.trim().length > 1 && anfrage.elements.telefon.value.replace(/\D/g, '').length > 5; $('#anfrage-fehler').hidden = gut; $('#anfrage-ok').hidden = !gut; if (gut) $('#anfrage-ok').focus(); });
