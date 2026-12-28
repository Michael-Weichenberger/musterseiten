// Musterseite Villa am See: Ansicht wählen, Ebenen, Raumpunkte, Räume zum Hineingehen (ziehen zum Umsehen), Terminanfrage
const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
const menue = $('#menue'), nav = $('#nav');
menue.addEventListener('click', () => menue.setAttribute('aria-expanded', nav.classList.toggle('offen')));

const haus = $('#haus');
if (haus) {
  const punkte = $$('.punkt'), raeume = $$('.raum'), bilder = $$('.lage-bild'), drinnen = $('#drinnen'), tafel = $('#tafel');
  const sichtK = $$('#sicht button'), ebenenK = $$('#ebenen button'), hinein = $('#hinein'), hinaus = $('#hinaus');
  const schmal = matchMedia('(max-width:1000px)');
  let sicht = 'oben', ebene = 'eg', raum = 'wohnen', innen = false, zx = 0, zy = 0;
  const daten = id => raeume.find(r => r.dataset.id === id).dataset;
  const zeigen = () => punkte.forEach(p => { p.classList.toggle('zeig', schmal.matches || p.dataset.ebene === ebene); p.setAttribute('aria-pressed', p.dataset.id === raum); });
  const tafelSetzen = () => {
    const d = daten(raum); $('img', raeume.find(r => r.dataset.id === raum)).loading = 'eager'; $('#t-nr').textContent = d.nr; $('#t-name').textContent = d.name; $('#t-flaeche').textContent = d.flaeche; $('#t-satz').textContent = d.satz;
    tafel.classList.remove('neu'); void tafel.offsetWidth; tafel.classList.add('neu');
  };
  const lage = () => { const r = raeume.find(x => x.dataset.id === raum); r.style.setProperty('--zx', zx + 'px'); r.style.setProperty('--zy', zy + 'px'); };
  const raus = () => { innen = false; haus.classList.remove('innen'); drinnen.hidden = true; drinnen.classList.remove('auf', 'gezogen'); hinein.hidden = false; hinaus.hidden = true; };
  const rein = () => {
    innen = true; zx = zy = 0; raeume.forEach(r => { r.hidden = r.dataset.id !== raum; }); lage();
    drinnen.hidden = false; drinnen.classList.remove('auf', 'gezogen'); void drinnen.offsetWidth; drinnen.classList.add('auf');
    haus.classList.add('innen'); hinein.hidden = true; hinaus.hidden = false;
  };
  const waehlen = id => { raum = id; ebene = punkte.find(p => p.dataset.id === id).dataset.ebene; ebenenK.forEach(b => b.setAttribute('aria-pressed', b.dataset.ebene === ebene)); zeigen(); tafelSetzen(); if (innen) rein(); };
  const sichtSetzen = s => { sicht = s; haus.dataset.sicht = s; sichtK.forEach(b => b.setAttribute('aria-pressed', b.dataset.sicht === s)); bilder.forEach((b, n) => b.classList.toggle('da', ['oben', 'garten', 'ankunft'][n] === s)); if (innen) raus(); };
  punkte.forEach(p => p.addEventListener('click', () => waehlen(p.dataset.id)));
  sichtK.forEach(b => b.addEventListener('click', () => sichtSetzen(b.dataset.sicht)));
  ebenenK.forEach(b => b.addEventListener('click', () => waehlen(punkte.find(p => p.dataset.ebene === b.dataset.ebene).dataset.id)));
  hinein.addEventListener('click', rein); hinaus.addEventListener('click', raus);
  schmal.addEventListener('change', zeigen);
  // Umsehen: Bild ist größer als der Rahmen und lässt sich in seinen Grenzen ziehen
  let zieht = false, sx = 0, sy = 0, ax = 0, ay = 0;
  const grenze = () => { const r = drinnen.getBoundingClientRect(); return [r.width * .115, r.height * .075]; };
  drinnen.addEventListener('pointerdown', e => { zieht = true; sx = e.clientX; sy = e.clientY; ax = zx; ay = zy; drinnen.classList.add('zieht', 'gezogen'); drinnen.setPointerCapture(e.pointerId); });
  drinnen.addEventListener('pointermove', e => { if (!zieht) return; const [gx, gy] = grenze(); zx = Math.max(-gx, Math.min(gx, ax + e.clientX - sx)); zy = Math.max(-gy, Math.min(gy, ay + e.clientY - sy)); lage(); });
  const los = () => { zieht = false; drinnen.classList.remove('zieht'); };
  drinnen.addEventListener('pointerup', los); drinnen.addEventListener('pointercancel', los);
  drinnen.addEventListener('keydown', e => { const k = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[e.key]; if (!k) return; e.preventDefault(); const [gx, gy] = grenze(); zx = Math.max(-gx, Math.min(gx, zx + k[0])); zy = Math.max(-gy, Math.min(gy, zy + k[1])); drinnen.classList.add('gezogen'); lage(); });
  haus.dataset.sicht = 'oben'; zeigen(); $('img', raeume.find(r => r.dataset.id === raum)).loading = 'eager';
  window.villa = () => ({ sicht, ebene, raum, innen, nr: $('#t-nr').textContent, name: $('#t-name').textContent, zeig: punkte.filter(p => p.classList.contains('zeig')).map(p => p.dataset.id).join(), zx: Math.round(zx), zy: Math.round(zy), offen: !drinnen.hidden });
  window.villaZiehen = (x, y) => { const [gx, gy] = grenze(); zx = Math.max(-gx, Math.min(gx, x)); zy = Math.max(-gy, Math.min(gy, y)); lage(); };
}

const f = $('#anfrage-form');
if (f) {
  const tage = $('#tage'), kurz = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa']; let tag = null;
  for (let d = new Date(), n = 0; n < 5;) { d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1); if (d.getDay() < 2) continue; const b = document.createElement('button'), z = document.createElement('b'); b.type = 'button'; b.className = 'tag'; b.dataset.tag = d.getDate() + '.' + (d.getMonth() + 1) + '.'; b.setAttribute('aria-pressed', 'false'); b.append(kurz[d.getDay()]); z.textContent = d.getDate(); b.append(z); tage.append(b); n++; }
  tage.addEventListener('click', e => { const b = e.target.closest('.tag'); if (!b) return; tag = b.dataset.tag; $('#anfrage-ok').hidden = true; $$('.tag', tage).forEach(x => x.setAttribute('aria-pressed', x === b)); });
  f.addEventListener('submit', e => { e.preventDefault(); const gut = !!tag && f.elements.name.value.trim().length > 1 && f.elements.telefon.value.replace(/\D/g, '').length >= 6; $('#anfrage-fehler').hidden = gut; $('#anfrage-ok').hidden = !gut; if (gut) $('#anfrage-ok').focus(); });
  window.villaTag = () => tag;
}
