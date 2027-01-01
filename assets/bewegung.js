// Jede App bewegt ihren Bildschirm auf ihre Art. Das Aussehen steht in bewegung.css.
const el = (klasse, eltern, text = '') => {
  const e = document.createElement('i');
  e.className = klasse;
  e.setAttribute('aria-hidden', 'true');
  e.textContent = text;
  eltern.append(e);
  return e;
};
const basis = new URL('.', import.meta.url).href, wurzel = new URL('../', basis).href;

const karte = (url, klasse) => {
  const d = document.createElement('div'), img = new Image();
  d.className = `geraet ${klasse}`;
  d.setAttribute('aria-hidden', 'true');
  img.src = url; img.alt = ''; img.width = 660; img.height = 1435;
  d.append(img);
  return d;
};

/* AMRAP: Der Bildschirm wird zur Zeichenfläche, die Runden zählen hoch und der Knopf zählt mit. */
function zaehler(geraet, worte) {
  const bild = geraet.querySelector('img'), blatt = document.createElement('canvas'), stift = blatt.getContext('2d');
  let runden = 9, uhr = 0;
  const malen = () => {
    if (!bild.naturalWidth) return;
    const e = blatt.width / 402;
    stift.drawImage(bild, 0, 0);
    stift.fillStyle = '#000';
    stift.fillRect(60 * e, 330 * e, 282 * e, 158 * e);
    stift.textAlign = 'center';
    stift.fillStyle = runden > 11 ? '#30D158' : '#fff';
    stift.font = `700 ${92 * e}px -apple-system,Inter,Roboto,sans-serif`;
    stift.fillText(runden, 201 * e, 410 * e);
    stift.font = `500 ${15 * e}px -apple-system,Inter,Roboto,sans-serif`;
    if (runden <= 11) stift.fillStyle = '#8c8c8c';
    stift.fillText(runden > 11 ? worte.neu : worte.rekord, 201 * e, 446 * e);
  };
  bild.decode().then(() => {
    blatt.width = bild.naturalWidth; blatt.height = bild.naturalHeight;
    blatt.setAttribute('role', 'img');
    blatt.setAttribute('aria-label', bild.alt);
    bild.hidden = true;
    geraet.append(blatt);
    malen();
  }).catch(() => {});
  blatt.addEventListener('click', ev => {
    const r = blatt.getBoundingClientRect(), y = (ev.clientY - r.top) / r.height;
    if (y < 0.7 || y > 0.92) return;
    clearInterval(uhr);
    runden++;
    malen();
  });
  return {
    an() {
      clearInterval(uhr);
      runden = 5; malen();
      uhr = setInterval(() => { runden++; malen(); if (runden >= 9) clearInterval(uhr); }, 420);
    },
    aus() { clearInterval(uhr); }
  };
}

export function bewegung(bild, art, worte = {}) {
  const geraet = bild.querySelector('.geraet');
  bild.classList.add('bewegt', `b-${art}`);
  let extra = null;
  if (art === 'flug') {
    bild.append(karte(`${basis}flightcards-sammlung.webp`, 'links'), karte(`${basis}flightcards-statistik.webp`, 'rechts'));
    el('route', bild);
  } else if (art === 'amrap') {
    extra = zaehler(geraet, worte);
  } else if (art === 'polster') {
    el('kissen k1', bild); el('kissen k2', bild);
    for (let i = 1; i <= 4; i++) el(`muenze m${i}`, bild, '€');
  } else if (art === 'dran') {
    const sprache = document.documentElement.lang === 'en' ? 'en' : 'de';
    bild.append(karte(`${wurzel}assets/dran-verlauf-${sprache}.webp`, 'blatt b2'), karte(`${wurzel}assets/dran-plan-${sprache}.webp`, 'blatt b1'));
    for (let i = 1; i <= 4; i++) el(`haken h${i}`, bild, '✓');
  } else if (art === 'motor') {
    el('strasse', bild);
  }
  let laeuft = false;
  return {
    setze(an) {
      if (an === laeuft) return;
      laeuft = an;
      bild.classList.toggle('spielt', an);
      extra?.[an ? 'an' : 'aus']();
    }
  };
}
