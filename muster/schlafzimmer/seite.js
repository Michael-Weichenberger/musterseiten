// Musterseite Einrichtungsstudio: beim Scrollen kommt je Schritt das nächste Bild desselben Raums dazu; Menü; Anfrage (sendet nichts)
const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
const menue = $('#menue'), nav = $('#nav');
menue.addEventListener('click', () => menue.setAttribute('aria-expanded', nav.classList.toggle('offen')));
nav.addEventListener('click', e => { if (e.target.closest('a')) { nav.classList.remove('offen'); menue.setAttribute('aria-expanded', 'false'); } });

const bau = $('#bau'), buehne = $('.buehne'), lagen = $$('.lage'), sprossen = $$('.sprosse'), karte = $('#karte');
let stufe = 1, lauf = 0, groesse = null;
const klemme = v => Math.max(0, Math.min(1, v));
// Boden kommt von vorn nach hinten, Wände von links nach rechts, Möbel und Licht blenden ein
const teil = [1, 0, 0, 0, 0, 0];
const maske = (el, richtung, t) => { const b = t * 125, m = t >= 1 ? 'none' : 'linear-gradient(' + richtung + ', #000 ' + (b - 25).toFixed(2) + '%, transparent ' + b.toFixed(2) + '%)'; el.style.opacity = t > 0 ? 1 : 0; el.style.webkitMaskImage = m; el.style.maskImage = m; };
const zeigen = (el, n, t) => { teil[n - 1] = t; if (n === 2) maske(el, 'to top', t); else if (n === 3) maske(el, 'to right', t); else el.style.opacity = t.toFixed(3); };
const malen = () => {
  const weg = bau.offsetHeight - innerHeight, p = klemme((scrollY - bau.offsetTop) / weg); lauf = p * 5;
  lagen.forEach(l => { const n = +l.dataset.n; if (n > 1) zeigen(l, n, n < 4 ? klemme((lauf - (n - 2)) * 1.7 - .35) : klemme((lauf - (n - 2)) * 2.6 - .8)); });
  buehne.style.setProperty('--oben', klemme(1 - lauf * 2.2).toFixed(3));
  const neu = Math.min(6, Math.floor(lauf + .5) + 1);
  if (neu !== stufe) {
    stufe = neu; const s = sprossen[neu - 1];
    $('#k-nr').textContent = neu; $('#k-name').textContent = s.dataset.name; $('#k-satz').textContent = s.dataset.satz;
    sprossen.forEach((x, i) => { x.classList.toggle('war', i < neu - 1); if (i === neu - 1) x.setAttribute('aria-current', 'step'); else x.removeAttribute('aria-current'); });
    karte.classList.remove('wechsel'); void karte.offsetWidth; karte.classList.add('wechsel');
  }
};
// Hintergrund unten: jede Fläche kommt, während die Lücke vor ihrem Abschnitt durchs Bild läuft. Putz wird von links gezogen, Lamellen steigen einzeln, Parkett wächst schräg, Leinen fällt von oben
const flaechen = $$('.g-lage'), boegen = $$('#unten > section'), stand = [1, 0, 0, 0, 0];
const setze = (el, m, gr, ort, t) => { el.style.opacity = t > 0 ? 1 : 0; el.style.webkitMaskImage = el.style.maskImage = t >= 1 ? 'none' : m; el.style.webkitMaskSize = el.style.maskSize = t >= 1 ? 'auto' : gr; el.style.webkitMaskPosition = el.style.maskPosition = t >= 1 ? '0 0' : ort; el.style.webkitMaskRepeat = el.style.maskRepeat = 'no-repeat'; };
const kante = (richtung, t, weich) => { const b = t * (100 + weich); return 'linear-gradient(' + richtung + ', #000 ' + (b - weich).toFixed(2) + '%, transparent ' + b.toFixed(2) + '%)'; };
const lamellen = t => { const n = 14, m = [], o = []; for (let i = 0; i < n; i++) { m.push(kante('to top', klemme(t * 1.9 - (i * 5 % n) / n * .9), 6)); o.push((i / (n - 1) * 100).toFixed(2) + '% 0'); } return [m.join(','), (100 / n + .2).toFixed(2) + '% 100%', o.join(',')]; };
const grundMalen = () => {
  const h = innerHeight;
  flaechen.forEach((el, k) => {
    if (!k) return; const t = klemme((h * .96 - boegen[k].getBoundingClientRect().top) / (h * .62)); stand[k] = t;
    if (k === 1) setze(el, kante('to right', t, 22), '100% 100%', '0 0', t);
    else if (k === 2) { const l = lamellen(t); setze(el, l[0], l[1], l[2], t); }
    else if (k === 3) setze(el, kante('to top right', t, 12), '100% 100%', '0 0', t);
    else setze(el, kante('to bottom', t, 30), '100% 100%', '0 0', t);
  });
};
let wartet = false;
const beiScroll = () => { if (wartet) return; wartet = true; requestAnimationFrame(() => { wartet = false; malen(); grundMalen(); }); };
addEventListener('scroll', beiScroll, { passive: true }); addEventListener('resize', beiScroll); malen(); grundMalen();
$('#leiter').addEventListener('click', e => { const s = e.target.closest('.sprosse'); if (!s) return; scrollTo({ top: bau.offsetTop + (bau.offsetHeight - innerHeight) * ((+s.dataset.n - 1) / 5) + 1 }); });

const f = $('#anfrage-form'), groessen = $('#groessen');
groessen.addEventListener('click', e => { const b = e.target.closest('.gr'); if (!b) return; groesse = b.dataset.gr; $('#anfrage-ok').hidden = true; $$('.gr', groessen).forEach(x => x.setAttribute('aria-pressed', x === b)); });
f.addEventListener('submit', e => { e.preventDefault(); const gut = !!groesse && f.elements.name.value.trim().length > 1 && f.elements.telefon.value.replace(/\D/g, '').length >= 6; $('#anfrage-fehler').hidden = gut; $('#anfrage-ok').hidden = !gut; if (gut) $('#anfrage-ok').focus(); });
f.addEventListener('input', () => { $('#anfrage-ok').hidden = true; });
window.zimmer = () => ({ stufe, name: $('#k-name').textContent, lauf: +lauf.toFixed(2), sichtbar: teil.filter(t => t >= 1).length, groesse, grund: stand.map(t => +t.toFixed(2)) });
