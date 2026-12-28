/* Malerwerkstatt Feinkante · Musterseite · Fahrt ins Bild, Kreppkante, Rundgang, Farbfächer, Q-Stufen, Schichtaufbau.
   Keine Cookies, kein Tracking, keine externen Anfragen.
   Ruhe: bei prefers-reduced-motion: reduce oder mit dem Schalter ?ruhig=1 läuft nichts, alle Inhalte stehen sichtbar da. */
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var wunsch = window.matchMedia('(prefers-reduced-motion: reduce)');
  var schalter = /[?&]ruhig=1(?:&|$)/.test(window.location.search);
  var ruhig = { matches: wunsch.matches || schalter };
  var schmal = window.matchMedia('(max-width: 760px)');
  var einstieg = document.querySelector('.einstieg');
  var kopf = document.getElementById('kopf');

  if (ruhig.matches) { document.documentElement.classList.add('ruhig'); }

  function begrenzen(x) { return Math.min(1, Math.max(0, x)); }

  /* Fahrt ins Bild und Kreppkante: Fortschritt 0 bis 1 als --f, Kante als --kante (Prozent) */
  var ziel = 0;
  var wert = 0;
  var laeuft = false;
  var kanteStart = 100;      /* beim Laden: alles noch roh */
  var kanteRuhe = 58;        /* nach der Einfahrt */
  var einfahrt = 0;          /* 0 bis 1, Ladeanimation der Kante */

  /* auf niedrigen Handys sitzt die Kante höher, damit der Kreppstreifen nicht durch die Überschrift läuft */
  function kanteRuheWert() { return schmal.matches ? (window.innerHeight < 740 ? 75 : 57) : kanteRuhe; }

  function kanteSetzen() {
    if (!einstieg) { return; }
    var ruheWert = kanteRuheWert();
    var weich = 1 - Math.pow(1 - einfahrt, 3);
    var k = kanteStart + (ruheWert - kanteStart) * weich;
    /* beim Scrollen wandert die Kante weiter, bis der Raum ganz gestrichen ist (am Handy sparsamer) */
    var weg = schmal.matches ? 0.55 : 1;
    k = k * (1 - wert * weg);
    einstieg.style.setProperty('--kante', k.toFixed(2));
  }

  function fortschritt() {
    if (!einstieg) { return 0; }
    var r = einstieg.getBoundingClientRect();
    var weg = r.height - window.innerHeight;
    if (weg <= 0) { return 0; }
    return begrenzen(-r.top / weg);
  }

  function schritt() {
    wert += (ziel - wert) * 0.09;
    if (Math.abs(ziel - wert) < 0.0005) { wert = ziel; }
    einstieg.style.setProperty('--f', wert.toFixed(4));
    kanteSetzen();
    if (wert !== ziel) {
      window.requestAnimationFrame(schritt);
    } else {
      laeuft = false;
    }
  }

  function beimScrollen() {
    if (kopf) {
      var grenze = einstieg ? einstieg.offsetTop + einstieg.offsetHeight - kopf.offsetHeight - window.innerHeight * 0.5 : 80;
      kopf.classList.toggle('fest', window.scrollY > grenze);
    }
    if (einstieg) {
      var versatz = Math.max(0, Math.round(einstieg.getBoundingClientRect().top));
      einstieg.style.setProperty('--versatz', versatz + 'px');
    }
    if (!einstieg || ruhig.matches) { return; }
    ziel = fortschritt();
    if (!laeuft) {
      laeuft = true;
      window.requestAnimationFrame(schritt);
    }
  }

  var einstiegText = document.querySelector('.ebene-text');
  function textMessen() {
    if (einstieg && einstiegText) { einstieg.style.setProperty('--texthoehe', einstiegText.offsetHeight + 'px'); }
  }
  textMessen();
  window.addEventListener('resize', textMessen);
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(textMessen); }

  if (einstieg) {
    if (ruhig.matches) {
      einfahrt = 1;
      kanteSetzen();
    } else {
      var beginn = null;
      var dauer = 2600;
      var verzoegerung = 450;
      var ladeSchritt = function (zeit) {
        if (beginn === null) { beginn = zeit; }
        einfahrt = begrenzen((zeit - beginn - verzoegerung) / dauer);
        kanteSetzen();
        if (einfahrt < 1) { window.requestAnimationFrame(ladeSchritt); }
      };
      window.requestAnimationFrame(ladeSchritt);
    }
  }

  window.addEventListener('scroll', beimScrollen, { passive: true });
  window.addEventListener('resize', function () { beimScrollen(); kanteSetzen(); });
  beimScrollen();

  /* Menü am Handy */
  var knopf = document.querySelector('.menueknopf');
  var menue = document.getElementById('menue');
  if (knopf && menue && kopf) {
    var schliessen = function () {
      kopf.classList.remove('offen');
      knopf.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('menue-offen');
    };
    knopf.addEventListener('click', function () {
      var offen = kopf.classList.toggle('offen');
      knopf.setAttribute('aria-expanded', offen ? 'true' : 'false');
      document.body.classList.toggle('menue-offen', offen);
    });
    menue.addEventListener('click', function (e) { if (e.target.closest('a')) { schliessen(); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { schliessen(); } });
  }

  /* Beim Hereinscrollen: Fächer öffnen, Protokoll abhaken */
  var beobachtet = [].slice.call(document.querySelectorAll('.faecher, .protokoll-blatt'));
  if ('IntersectionObserver' in window && !ruhig.matches) {
    var sichtbar = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('sichtbar');
          sichtbar.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -18% 0px' });
    beobachtet.forEach(function (el) { sichtbar.observe(el); });
  } else {
    beobachtet.forEach(function (el) { el.classList.add('sichtbar'); });
  }

  /* Rundgang: Das Bild bleibt stehen, die Station in der Bildschirmmitte bestimmt, welches Bild oben liegt.
     Ohne IntersectionObserver oder in Ruhe bleibt die einfache Fassung stehen: jedes Bild neben seinem Text. */
  var stationen = [].slice.call(document.querySelectorAll('.station'));
  function stationSetzen(index) {
    stationen.forEach(function (st, i) {
      st.classList.toggle('aktiv', i === index);
      st.classList.toggle('war', i < index);
    });
  }
  if (stationen.length && 'IntersectionObserver' in window && !ruhig.matches) {
    document.documentElement.classList.add('rundgang-an');
    stationSetzen(0);
    var stationBeobachter = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (e.isIntersecting) { stationSetzen(stationen.indexOf(e.target.parentNode)); }
      });
    }, { rootMargin: '-48% 0px -48% 0px' });
    stationen.forEach(function (st) {
      var text = st.querySelector('.station-text');
      if (text) { stationBeobachter.observe(text); }
    });
  }

  /* Farbtonfächer: ein Blatt offen */
  var blaetter = [].slice.call(document.querySelectorAll('.blatt'));
  blaetter.forEach(function (blatt) {
    var b = blatt.querySelector('.blatt-knopf');
    if (!b) { return; }
    b.addEventListener('click', function () {
      if (blatt.classList.contains('offen')) { return; }
      blaetter.forEach(function (andere) {
        var ak = andere.querySelector('.blatt-knopf');
        var ai = andere.querySelector('.blatt-inhalt');
        var offen = andere === blatt;
        andere.classList.toggle('offen', offen);
        if (ak) { ak.setAttribute('aria-expanded', offen ? 'true' : 'false'); }
        if (ai) { ai.hidden = !offen; }
      });
    });
  });

  /* Q-Stufen-Regler */
  var regler = document.getElementById('q-regler');
  var wandprobe = document.getElementById('wandprobe');
  var qtexte = [].slice.call(document.querySelectorAll('.qtext'));
  var qNamen = { 1: 'Q1, Grundverspachtelung', 2: 'Q2, Standardverspachtelung', 3: 'Q3, Sonderverspachtelung', 4: 'Q4, vollflächig geglättet' };
  function qSetzen() {
    var q = parseInt(regler.value, 10) || 2;
    if (wandprobe) { wandprobe.setAttribute('data-stufe', String(q)); }
    regler.setAttribute('aria-valuetext', qNamen[q]);
    qtexte.forEach(function (t) { t.hidden = parseInt(t.getAttribute('data-q'), 10) !== q; });
  }
  if (regler) {
    regler.addEventListener('input', qSetzen);
    qSetzen();
  }

  /* Schichtaufbau im Wandschnitt folgt dem Ablauf */
  var wandschnitt = document.getElementById('wandschnitt');
  var schritte = [].slice.call(document.querySelectorAll('.schritt'));
  function schichtSetzen(index) {
    schritte.forEach(function (s, i) {
      s.classList.toggle('aktiv', i === index);
      s.classList.toggle('erledigt', i < index);
    });
    if (wandschnitt && schritte[index]) {
      wandschnitt.setAttribute('data-schicht', schritte[index].getAttribute('data-schicht'));
    }
  }
  if (schritte.length) {
    if ('IntersectionObserver' in window && !ruhig.matches) {
      var schichtBeobachter = new IntersectionObserver(function (eintraege) {
        eintraege.forEach(function (e) {
          if (e.isIntersecting) { schichtSetzen(schritte.indexOf(e.target)); }
        });
      }, { rootMargin: '-42% 0px -48% 0px' });
      schritte.forEach(function (s) { schichtBeobachter.observe(s); });
      schichtSetzen(0);
    } else {
      schichtSetzen(schritte.length - 1);
    }
  }

  /* Formular: Musterseite, nichts wird gesendet */
  var formular = document.getElementById('anfrage');
  var hinweis = document.getElementById('anfrage-hinweis');
  if (formular && hinweis) {
    formular.addEventListener('submit', function (e) {
      e.preventDefault();
      hinweis.hidden = false;
      hinweis.focus && hinweis.setAttribute('tabindex', '-1');
      hinweis.focus();
    });
  }
})();

/* Farbtöne an der Wand */
(function () {
  'use strict';
  var bilder = [].slice.call(document.querySelectorAll('#farbe-bilder img'));
  var knoepfe = [].slice.call(document.querySelectorAll('.ton'));
  var text = document.getElementById('farbe-text');
  if (!bilder.length || !text) { return; }
  knoepfe.forEach(function (k) {
    k.addEventListener('click', function () {
      var n = Number(k.dataset.ton);
      bilder.forEach(function (b, i) { if (i === n) { b.loading = 'eager'; } b.classList.toggle('da', i === n); });
      knoepfe.forEach(function (a) { a.setAttribute('aria-pressed', String(a === k)); });
      text.textContent = k.dataset.text;
    });
  });
}());
