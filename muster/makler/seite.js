// Musterseite Maklerbüro: Objekt in der Bühne wählen, Objekte filtern, Makler wählen, Anfrage (sendet nichts)
const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
const menue = $('#menue'), nav = $('#nav');
menue.addEventListener('click', () => menue.setAttribute('aria-expanded', nav.classList.toggle('offen')));
nav.addEventListener('click', e => { if (e.target.closest('a')) { nav.classList.remove('offen'); menue.setAttribute('aria-expanded', 'false'); } });
const neu = (el, kl) => { el.classList.remove(kl); void el.offsetWidth; el.classList.add(kl); };
let objekt = null, art = 'alle', mensch = null, objektart = null;

const reihe = $('#reihe');
if (reihe) {
  const knoepfe = $$('.r-knopf', reihe), bilder = $$('.schau-bild'), schild = $('#schild');
  const waehlen = id => {
    const k = knoepfe.find(x => x.dataset.id === id); if (!k || id === objekt) return; const erst = objekt === null; objekt = id;
    knoepfe.forEach(x => x.setAttribute('aria-pressed', x === k)); bilder.forEach(b => { if (b.dataset.id === id) b.loading = 'eager'; b.classList.toggle('da', b.dataset.id === id); });
    const d = k.dataset; $('#s-art').textContent = d.art; $('#s-name').textContent = d.name; $('#s-ort').textContent = d.ort; $('#s-qm').textContent = d.qm; $('#s-preis').textContent = d.preis; $('#s-link').href = '/muster/makler/objekt/' + id + '/';
    if (!erst) neu(schild, 'wechsel');
  };
  reihe.addEventListener('click', e => { const k = e.target.closest('.r-knopf'); if (k) waehlen(k.dataset.id); });
  waehlen('stadtvilla');

  const karten = $$('.karte'), filter = $('#filter');
  filter.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; art = b.dataset.art; $$('button', filter).forEach(x => x.setAttribute('aria-pressed', x === b));
    let n = 0; karten.forEach(k => { const zeig = art === 'alle' || k.dataset.art === art; k.hidden = !zeig; if (zeig) n++; }); $('#treffer').textContent = n + ' von ' + karten.length + ' Objekten'; });

  const wahl = $('#l-wahl'), leute = $$('.l-bild');
  wahl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.dataset.id === mensch) return; mensch = b.dataset.id; $$('button', wahl).forEach(x => x.setAttribute('aria-pressed', x === b));
    leute.forEach(l => { if (l.dataset.id === mensch) l.loading = 'eager'; l.classList.toggle('da', l.dataset.id === mensch); });
    $('#l-gebiet').textContent = b.dataset.gebiet; $('#l-satz').textContent = b.dataset.satz; const t = $('#l-tel'); t.textContent = b.dataset.tel; t.href = 'tel:+49' + b.dataset.tel.replace(/\s/g, '').slice(1); neu($('.l-text'), 'wechsel'); });
  mensch = 'seidel';
}

const f = $('#anfrage-form');
if (f) {
  const arten = $('#arten');
  if (arten) arten.addEventListener('click', e => { const b = e.target.closest('.art'); if (!b) return; objektart = b.dataset.art; $('#anfrage-ok').hidden = true; $$('.art', arten).forEach(x => x.setAttribute('aria-pressed', x === b)); });
  f.addEventListener('submit', e => { e.preventDefault(); const gut = (!arten || !!objektart) && f.elements.name.value.trim().length > 1 && f.elements.telefon.value.replace(/\D/g, '').length >= 6; $('#anfrage-fehler').hidden = gut; $('#anfrage-ok').hidden = !gut; if (gut) $('#anfrage-ok').focus(); });
  f.addEventListener('input', () => { $('#anfrage-ok').hidden = true; });
}
window.makler = () => ({ objekt, name: ($('#s-name') || {}).textContent, preis: ($('#s-preis') || {}).textContent, link: ($('#s-link') || {}).pathname, art, treffer: ($('#treffer') || {}).textContent, sichtbar: $$('.karte:not([hidden])').length, mensch, tel: ($('#l-tel') || {}).textContent, objektart });
