// Musterseite Autohaus, Unterseiten: Menü und die Terminanfrage der Werkstatt
const $ = s => document.querySelector(s), menue = $('#menue'), nav = $('#nav');
menue.addEventListener('click', () => menue.setAttribute('aria-expanded', nav.classList.toggle('offen')));
const f = $('#anfrage-form');
if (f) f.addEventListener('submit', e => { e.preventDefault(); const gut = f.elements.name.value.trim().length > 1 && f.elements.telefon.value.replace(/\D/g, '').length >= 6; $('#anfrage-fehler').hidden = gut; $('#anfrage-ok').hidden = !gut; if (gut) $('#anfrage-ok').focus(); });
