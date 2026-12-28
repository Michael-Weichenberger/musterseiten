// Bewegung beim Scrollen für alle Musterseiten. Jede Seite wählt ihre Art über data-art am Script-Tag.
// Elemente, die eine Seite schon selbst bewegt, bleiben unberührt.
(() => {
  const ich = document.currentScript;
  const start = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches ) return;
    const ARTEN = {
      steigen:  { y: 28, t: .8,  takt: 90,  bild: 'steigen' },
      wischen:  { y: 14, t: .9,  takt: 80,  bild: 'links' },
      vorhang:  { y: 44, t: 1.1, takt: 110, bild: 'unten', e: 'cubic-bezier(.16,1,.3,1)' },
      seitlich: { x: 46, t: .85, takt: 90,  bild: 'zoom' },
      hart:     { y: 64, t: .42, takt: 55,  bild: 'oben', e: 'cubic-bezier(.2,.9,.1,1)' },
      weich:    { y: 18, s: .97, t: 1.25, takt: 140, bild: 'mitte', e: 'cubic-bezier(.25,.6,.3,1)' },
      zoom:     { s: .92, y: 10, t: .9, takt: 80, bild: 'zoom' },
      faecher:  { y: 34, r: 2.2, t: .95, takt: 100, bild: 'rechts' },
    };
    const SCHNITT = { links: 'inset(0 100% 0 0)', rechts: 'inset(0 0 0 100%)', unten: 'inset(100% 0 0 0)', oben: 'inset(0 0 100% 0)', mitte: 'inset(12% 12% 12% 12% round 12px)', zoom: 'inset(7% 7% 7% 7%)' };
    const a = ARTEN[ich && ich.dataset.art] || ARTEN.steigen;
    const haupt = document.querySelector('main') || document.body;
    const eigen = el => {            // bewegt die Seite dieses Element schon selbst?
      for (let e = el; e && e !== document.body; e = e.parentElement) {
        const c = getComputedStyle(e);
        if (c.position === 'sticky' || c.position === 'fixed') return true;
        if (e !== el && e !== haupt && (c.transform !== 'none' || +c.opacity < 1)) return true;
      }
      const c = getComputedStyle(el);
      if (c.transform !== 'none' || +c.opacity < 1 || c.animationName !== 'none' || c.visibility === 'hidden') return true;
      if (c.clipPath !== 'none' || c.translate !== 'none' || c.scale !== 'none' || c.rotate !== 'none') return true;
      return /opacity|transform|all|clip-path/.test(c.transitionProperty) && c.transitionDuration.split(',').some(d => parseFloat(d) > 0) && !/^(LI|FIGURE|IMG)$/.test(el.tagName);
    };
    const wahl = 'h1,h2,h3,p,li,figure,img,picture,video,form,table,dl,blockquote,address,details';
    const ziele = [...haupt.querySelectorAll(wahl)].filter(el => {
      if (el.closest('dialog,[hidden],.muster-hinweis,.mw-vermerk,nav,header.kopf,.kopf')) return false;
      if (el.parentElement.closest(wahl) && haupt.contains(el.parentElement.closest(wahl))) return false;
      const r = el.getBoundingClientRect();
      return r.width > 8 && r.height > 8 && !eigen(el);
    });
    if (!ziele.length) return;
    document.documentElement.classList.add('bw-an');
    let seite = 1;
    ziele.forEach(el => {
      const bild = /^(IMG|PICTURE|VIDEO)$/.test(el.tagName) || (el.tagName === 'FIGURE' && el.querySelector('img,video'));
      const s = el.style;
      s.setProperty('--bw-t', a.t + 's'); if (a.e) s.setProperty('--bw-e', a.e);
      if (bild) {
        el.classList.add('bw-bild'); s.setProperty('--bw-clip', SCHNITT[a.bild] || 'inset(0 0 0 0)');
        if (a.bild === 'zoom' || a.bild === 'mitte') s.setProperty('--bw-bs', '1.05');
        if (a.bild === 'steigen') { el.classList.remove('bw-bild'); s.setProperty('--bw-y', '36px'); }
      } else {
        if (a.y) s.setProperty('--bw-y', a.y + 'px');
        if (a.x) { s.setProperty('--bw-x', a.x * seite + 'px'); seite = -seite; }
        if (a.s) s.setProperty('--bw-s', a.s);
        if (a.r) { s.setProperty('--bw-r', a.r * seite + 'deg'); seite = -seite; }
      }
      el.classList.add('bw');
    });
    const fertig = el => { el.classList.remove('bw', 'bw-da', 'bw-bild'); ['--bw-t', '--bw-e', '--bw-clip', '--bw-bs', '--bw-y', '--bw-x', '--bw-s', '--bw-r', '--bw-d'].forEach(n => el.style.removeProperty(n)); if (!el.getAttribute('style')) el.removeAttribute('style'); };
    // Geprüft wird mit der Lage im Fenster, nicht mit einem IntersectionObserver: der sieht zugeschnittene Bilder nie.
    const offen = new Set(ziele); let wartet = false, uhr = 0;
    const pruefen = () => {
      wartet = false; const hoch = innerHeight, dran = [];
      offen.forEach(el => {
        const r = el.getBoundingClientRect();
        if ((r.width < 1 && r.height < 1) || r.bottom < 0) { offen.delete(el); fertig(el); }   // gerade versteckt oder schon vorbei: nicht warten lassen
        else if (r.top < hoch * .91) dran.push([el, r]);
      });
      dran.sort((p, q) => p[1].top - q[1].top || p[1].left - q[1].left).forEach(([el], i) => {
        const d = Math.min(i, 7) * a.takt; offen.delete(el);
        el.style.setProperty('--bw-d', d + 'ms');
        requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('bw-da')));
        setTimeout(() => fertig(el), d + a.t * 1250 + 250);
      });
      if (!offen.size) { removeEventListener('scroll', melden); removeEventListener('resize', melden); clearInterval(uhr); }
    };
    const melden = () => { if (!wartet) { wartet = true; requestAnimationFrame(pruefen); } };
    addEventListener('scroll', melden, { passive: true }); addEventListener('resize', melden); uhr = setInterval(melden, 350); pruefen();
    window.bewegung = () => ({ art: (ich && ich.dataset.art) || 'steigen', ziele: ziele.length, offen: document.querySelectorAll('.bw').length });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
