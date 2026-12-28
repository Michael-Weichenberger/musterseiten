// Hausklar: Musterseite mit bedienbarer Smart-Home-App. Alle Daten sind erfunden und liegen nur in dieser Datei.
(() => {
  const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');
  const bau = (art, klasse, inhalt) => { const e = document.createElement(art); if (klasse) e.className = klasse; if (inhalt != null) e.textContent = inhalt; return e; };

  // ---- Menü ----
  const menue = $('#menue'), nav = $('#nav');
  menue.addEventListener('click', () => { const auf = nav.classList.toggle('auf'); menue.setAttribute('aria-expanded', auf); });
  nav.addEventListener('click', e => { if (e.target.closest('a')) { nav.classList.remove('auf'); menue.setAttribute('aria-expanded', 'false'); } });

  // ---- Zustand des Musterhauses ----
  const RAEUME = [{ n: 'Wohnzimmer', ist: 17, soll: 17 }, { n: 'Küche', ist: 19, soll: 19 }, { n: 'Schlafzimmer', ist: 16, soll: 16 }, { n: 'Bad', ist: 20, soll: 20 }];
  const SZENEN = { 'Abend': { t: 22, l: 70, r: 'halb', m: 60, s: [1, 1, 1] }, 'Kino': { t: 21, l: 15, r: 'zu', m: 0, s: [1, 1, 0] }, 'Nacht': { t: 18, l: 0, r: 'zu', m: 0, s: [1, 1, 1] }, 'Außer Haus': { t: 16, l: 0, r: 'zu', m: 0, s: [1, 1, 1] } };
  const ROLL = { auf: 'Offen', halb: 'Halb zu', zu: 'Geschlossen' };
  const MIN = 14, MAX = 28;
  const z = { raum: 0, lueften: false, licht: 0, roll: 'auf', rollZuletzt: 'zu', musik: 0, sicher: { kamera: false, schloss: false, bewegung: false }, szene: '' };

  const pult = $('#pult'), klima = $('#ka-klima'), bogen = $('#bogen'), griff = $('#griff'), grad = $('#grad');
  const lichtZug = $('#licht-zug'), musikZug = $('#musik-zug'), geraete = $('#geraete');

  // Striche am Regler
  const striche = $('#striche');
  for (let n = 0; n < 60; n++) {
    const l = document.createElementNS(striche.namespaceURI, 'line'), w = n * 6 * Math.PI / 180, dick = n % 15 === 0, r1 = dick ? 66 : 70, r2 = 76;
    l.setAttribute('x1', (100 + Math.sin(w) * r1).toFixed(1)); l.setAttribute('y1', (100 - Math.cos(w) * r1).toFixed(1));
    l.setAttribute('x2', (100 + Math.sin(w) * r2).toFixed(1)); l.setAttribute('y2', (100 - Math.cos(w) * r2).toFixed(1));
    if (dick) l.setAttribute('class', 'dick'); striche.append(l);
  }

  const lampen = () => z.licht ? Math.max(1, Math.round(z.licht / 20)) : 0;
  const wachen = () => Object.values(z.sicher).filter(Boolean).length;
  const zug = (feld, wert, aus) => { feld.value = wert; feld.style.setProperty('--p', wert + '%'); aus.textContent = wert + ' %'; };

  const malen = () => {
    const r = RAEUME[z.raum], heizt = r.soll > r.ist, teil = (r.soll - MIN) / (MAX - MIN) * .78 + .04;
    grad.textContent = r.soll; $('#raum-name').textContent = r.n; $('#ist').textContent = r.ist + ' °C';
    bogen.style.strokeDashoffset = 1 - teil; griff.style.transform = `rotate(${(teil * 360).toFixed(1)}deg)`;
    klima.classList.toggle('ruht', !heizt);
    const ks = $('#klima-stand'); ks.textContent = heizt ? `Heizt auf ${r.soll} °C` : r.soll < r.ist ? `Kühlt ab auf ${r.soll} °C` : 'Heizung ruht'; ks.classList.toggle('aktiv', heizt);
    $('#lueften').setAttribute('aria-pressed', z.lueften);

    $('#ka-licht').classList.toggle('an', z.licht > 0); $('[data-was=licht]').setAttribute('aria-checked', z.licht > 0);
    $('#licht-unter').textContent = z.licht ? `${lampen()} von 5 an` : 'Aus'; zug(lichtZug, z.licht, $('#licht-wert'));

    $('#ka-roll').classList.toggle('an', z.roll !== 'auf'); $('[data-was=roll]').setAttribute('aria-checked', z.roll !== 'auf');
    $('#roll-unter').textContent = ROLL[z.roll]; $$('#stufen button').forEach(b => b.setAttribute('aria-pressed', b.dataset.roll === z.roll));

    $('#ka-musik').classList.toggle('an', z.musik > 0); $('[data-was=musik]').setAttribute('aria-checked', z.musik > 0);
    $('#musik-unter').textContent = z.musik ? 'Läuft · Abendmix' : 'Aus'; zug(musikZug, z.musik, $('#musik-wert'));

    const w = wachen(), su = $('#sicher-unter');
    $('#ka-sicher').classList.toggle('an', w === 3); su.textContent = w === 3 ? 'Alles gesichert' : w ? `${w} von 3 aktiv` : 'Nicht aktiv'; su.classList.toggle('aktiv', w === 3);
    $$('#wachen button').forEach(b => b.setAttribute('aria-pressed', z.sicher[b.dataset.wache]));

    $('#gruss-unter').textContent = z.szene ? `Szene „${z.szene}“ läuft` : 'Zu Hause ist alles ruhig';
    $$('#szenen button').forEach(b => b.classList.toggle('an', b.dataset.szene === z.szene));
    $('#live').textContent = `Gerade im Musterhaus: ${r.n} ${r.soll} °C, Licht ${z.licht ? z.licht + ' %' : 'aus'}, Rollläden ${ROLL[z.roll].toLowerCase()}${w === 3 ? ', Haus gesichert' : ''}`;

    const an = lampen(), liste = [
      ['Heizung', 'Wohnzimmer', RAEUME[0].soll + ' °C', RAEUME[0].soll > RAEUME[0].ist],
      ...['Deckenlicht|Wohnzimmer', 'Stehlampe|Wohnzimmer', 'Küchenlicht|Küche', 'Flurlicht|Flur', 'Terrassenlicht|Garten'].map((x, n) => [...x.split('|'), n < an ? 'An' : 'Aus', n < an]),
      ['Rollläden', 'Erdgeschoss', ROLL[z.roll], z.roll !== 'auf'],
      ['Lautsprecher', 'Wohnzimmer', z.musik ? z.musik + ' %' : 'Aus', z.musik > 0],
      ['Kamera', 'Einfahrt', z.sicher.kamera ? 'An' : 'Aus', z.sicher.kamera],
      ['Türschloss', 'Haustür', z.sicher.schloss ? 'Verriegelt' : 'Offen', z.sicher.schloss],
      ['Bewegungsmelder', 'Garten', z.sicher.bewegung ? 'An' : 'Aus', z.sicher.bewegung],
    ];
    geraete.replaceChildren(...liste.map(([name, ort, stand, aktiv]) => { const li = bau('li'), d = bau('div'); d.append(bau('b', '', name), bau('small', '', ort)); li.append(d, bau('span', 'pille' + (aktiv ? ' an' : ''), stand)); return li; }));
  };

  const temp = d => { const r = RAEUME[z.raum]; r.soll = Math.max(MIN, Math.min(MAX, r.soll + d)); };
  const selbst = () => { z.szene = ''; };

  // ---- Bereiche ----
  const reiter = $$('.reiter [role=tab]'); let offen = 'zuhause';
  const zeige = (name, fokus) => {
    offen = name;
    reiter.forEach(r => { const an = r.id === 'r-' + name; r.setAttribute('aria-selected', an); r.tabIndex = an ? 0 : -1; if (an && fokus) r.focus(); });
    $$('.bereich').forEach(b => { b.hidden = b.id !== 'b-' + name; });
  };
  $('.reiter').addEventListener('click', e => { const r = e.target.closest('[role=tab]'); if (r) zeige(r.id.slice(2)); });
  $('.reiter').addEventListener('keydown', e => {
    const n = reiter.indexOf(document.activeElement); if (n < 0 || !['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    e.preventDefault(); zeige(reiter[(n + (e.key === 'ArrowRight' ? 1 : reiter.length - 1)) % reiter.length].id.slice(2), true);
  });

  // ---- Bedienung ----
  pult.addEventListener('click', e => {
    const k = e.target.closest('button'); if (!k) return;
    if (k.id === 'waermer') { temp(1); selbst(); }
    else if (k.id === 'kuehler') { temp(-1); selbst(); }
    else if (k.id === 'lueften') z.lueften = !z.lueften;
    else if (k.id === 'raum') z.raum = (z.raum + 1) % RAEUME.length;
    else if (k.id === 'glocke') { k.classList.add('gelesen'); k.setAttribute('aria-label', 'Mitteilungen, keine neue'); }
    else if (k.id === 'zu-geraeten') zeige('geraete');
    else if (k.dataset.was === 'licht') { z.licht = z.licht ? 0 : 70; selbst(); }
    else if (k.dataset.was === 'musik') { z.musik = z.musik ? 0 : 60; selbst(); }
    else if (k.dataset.was === 'roll') { if (z.roll === 'auf') z.roll = z.rollZuletzt; else { z.rollZuletzt = z.roll; z.roll = 'auf'; } selbst(); }
    else if (k.dataset.roll) { z.roll = k.dataset.roll; if (z.roll !== 'auf') z.rollZuletzt = z.roll; selbst(); }
    else if (k.dataset.wache) { z.sicher[k.dataset.wache] = !z.sicher[k.dataset.wache]; selbst(); }
    else if ('frei' in k.dataset) { k.setAttribute('aria-checked', k.getAttribute('aria-checked') !== 'true'); return; }
    else if (k.dataset.szene) {
      const s = SZENEN[k.dataset.szene]; z.szene = k.dataset.szene; z.raum = 0; RAEUME[0].soll = s.t; z.licht = s.l; z.roll = s.r; if (s.r !== 'auf') z.rollZuletzt = s.r; z.musik = s.m;
      [z.sicher.kamera, z.sicher.schloss, z.sicher.bewegung] = s.s.map(Boolean); zeige('zuhause');
    } else return;
    malen();
  });
  lichtZug.addEventListener('input', () => { z.licht = +lichtZug.value; selbst(); malen(); });
  musikZug.addEventListener('input', () => { z.musik = +musikZug.value; selbst(); malen(); });

  // ---- Vorführung: Kacheln fliegen ein und schalten nacheinander ----
  const teile = $$('.ein', pult); let uhren = [], gestartet = false, fertig = false, blicke = 0;
  const spaeter = (ms, f) => uhren.push(setTimeout(f, ms));
  const blick = id => { teile.forEach(t => t.classList.toggle('im-blick', t.id === id)); if (id) { pult.dataset.blick = id; blicke++; } else delete pult.dataset.blick; };
  const lauf = (feld, zu, ms) => { const von = z[feld], t0 = performance.now(); const tick = t => { if (!gestartet || fertig) return; const p = Math.min(1, (t - t0) / ms); z[feld] = Math.round(von + (zu - von) * (1 - (1 - p) * (1 - p))); malen(); if (p < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); };
  const ende = () => { uhren.forEach(clearTimeout); uhren = []; blick(''); fertig = true; teile.forEach(t => t.classList.add('da')); };
  const zurueck = () => {
    uhren.forEach(clearTimeout); uhren = []; fertig = false; blick(''); RAEUME.forEach(r => { r.soll = r.ist; });
    Object.assign(z, { raum: 0, lueften: false, licht: 0, roll: 'auf', musik: 0, szene: '' }); z.sicher = { kamera: false, schloss: false, bewegung: false }; zeige('zuhause'); malen();
  };
  const start = () => {
    gestartet = true; zurueck();
    if (ruhig) { RAEUME[0].soll = 22; z.licht = 70; z.roll = 'halb'; z.rollZuletzt = 'halb'; z.musik = 60; z.sicher = { kamera: true, schloss: true, bewegung: true }; ende(); malen(); return; }
    teile.forEach((t, n) => { t.classList.remove('da'); spaeter(60 + n * 120, () => t.classList.add('da')); });
    spaeter(1700, () => blick('ka-klima'));
    for (let n = 1; n <= 5; n++) spaeter(1900 + n * 260, () => { RAEUME[0].soll = 17 + n; malen(); });
    spaeter(3900, () => { blick('ka-licht'); lauf('licht', 70, 900); });
    spaeter(5400, () => blick('ka-roll'));
    spaeter(5700, () => { z.roll = 'zu'; malen(); });
    spaeter(6300, () => { z.roll = 'halb'; z.rollZuletzt = 'halb'; malen(); });
    spaeter(7000, () => { blick('ka-musik'); lauf('musik', 60, 800); });
    spaeter(8400, () => blick('ka-sicher'));
    ['kamera', 'schloss', 'bewegung'].forEach((w, n) => spaeter(8700 + n * 400, () => { z.sicher[w] = true; malen(); }));
    spaeter(10200, ende);
  };
  // Wer selbst zugreift, beendet die Vorführung
  ['pointerdown', 'keydown'].forEach(art => pult.addEventListener(art, () => { if (gestartet && !fertig) ende(); }));
  $('#nochmal').addEventListener('click', () => { pult.scrollIntoView({ block: 'center', behavior: ruhig ? 'auto' : 'smooth' }); start(); });

  // ---- Ablauf: füllt sich beim Scrollen ----
  const strecke = $('#strecke'), voll = $('#linie-voll'), schritte = $$('#strecke li'), stand = $('#ablauf-stand');
  const STAND = ['Haus Aksoy: Besuch am Montag um 17 Uhr', 'Haus Aksoy: Angebot über 6.400 € ist da', 'Haus Aksoy: Einbau läuft, zwei Tage', 'Haus Aksoy: Räume und Szenen sind angelegt', 'Haus Aksoy: App läuft auf vier Handys'];
  let schritt = -1, anteil = 0;
  const ablaufMalen = () => {
    const r = strecke.getBoundingClientRect(), h = innerHeight, hochkant = matchMedia('(max-width:980px)').matches;
    anteil = ruhig ? 1 : Math.max(0, Math.min(1, hochkant ? (h * .62 - r.top) / r.height : (h * .8 - r.top) / (h * .55)));
    voll.style.transform = hochkant ? `scaleY(${anteil})` : `scaleX(${anteil})`;
    const n = ruhig ? 4 : Math.min(4, Math.floor(anteil * 4.999 + (anteil > 0 ? 0 : -1)));
    if (n !== schritt) { schritt = n; schritte.forEach((s, i) => s.classList.toggle('an', i <= n)); if (n >= 0) stand.textContent = STAND[n]; }
  };

  // ---- Preise ----
  let zahlweise = 'monat';
  $('#zahlweise').addEventListener('click', e => {
    const c = e.target.closest('.chip'); if (!c || c.dataset.art === zahlweise) return; zahlweise = c.dataset.art;
    $$('#zahlweise .chip').forEach(x => x.setAttribute('aria-pressed', x === c));
    $$('.preis strong').forEach(s => { const von = +s.textContent, zu = +s.dataset[zahlweise]; if (ruhig) { s.textContent = zu; return; } const t0 = performance.now(); const tick = t => { const p = Math.min(1, (t - t0) / 450); s.textContent = Math.round(von + (zu - von) * p); if (p < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
    $('#preis-zeile').textContent = zahlweise === 'jahr' ? 'Alle Preise mit Mehrwertsteuer, bei jährlicher Zahlung auf den Monat umgerechnet.' : 'Alle Preise mit Mehrwertsteuer, monatlich kündbar. Geräte und Einbau stehen im Angebot.';
  });

  // ---- Anfrage ----
  const form = $('#anfrage-form');
  form.addEventListener('submit', e => {
    e.preventDefault(); const gut = form.elements.name.value.trim().length > 1 && form.elements.telefon.value.replace(/\D/g, '').length >= 6;
    $('#anfrage-fehler').hidden = gut; $('#anfrage-ok').hidden = !gut; if (gut) $('#anfrage-ok').focus();
  });

  // ---- Einblenden und Scrollen ----
  const zeig = $$('.auftakt-text > *, .pult, .nutzen h2, .nutzen article, .ablauf h2, .vorspann, .preise-kopf, .preise article, .anfrage-gitter > *');
  zeig.forEach(e => e.classList.add('zeig'));
  const io = new IntersectionObserver(ein => ein.forEach(x => { if (!x.isIntersecting) return; const g = [...x.target.parentElement.children].filter(c => c.classList.contains('zeig')); x.target.style.transitionDelay = ruhig ? '0s' : g.indexOf(x.target) * 80 + 'ms'; x.target.classList.add('da'); io.unobserve(x.target); }), { threshold: .12 });
  zeig.forEach(e => io.observe(e));
  // Die Vorführung beginnt erst, wenn der Regler gut zu sehen ist
  const los = new IntersectionObserver(ein => { if (!ein.some(x => x.isIntersecting)) return; los.disconnect(); setTimeout(start, ruhig ? 0 : 400); }, { threshold: .6 });
  los.observe(klima);
  let wartet = false;
  addEventListener('scroll', () => { if (wartet) return; wartet = true; requestAnimationFrame(() => { wartet = false; ablaufMalen(); }); }, { passive: true });
  addEventListener('resize', ablaufMalen); ablaufMalen(); malen();

  // Für die Prüfung
  window.pult = () => ({ offen, raum: RAEUME[z.raum].n, temp: RAEUME[z.raum].soll, licht: z.licht, lampen: lampen(), roll: z.roll, musik: z.musik, wachen: wachen(), szene: z.szene, lueften: z.lueften, blick: pult.dataset.blick || '', blicke, da: teile.filter(t => t.classList.contains('da')).length, teile: teile.length, geraete: geraete.children.length, gestartet, fertig, zahlweise, preise: $$('.preis strong').map(s => s.textContent).join(), schritt, anteil: +anteil.toFixed(2) });
})();
