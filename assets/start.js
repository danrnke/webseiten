// Startseite: Scrollen führt durch das Tor und von App zu App.
import { Telefon } from './telefon.js';

const $ = (s, w = document) => w.querySelector(s), wurzel = document.documentElement;
const buehne = $('#buehne'), rahmen = $('.rahmen'), szenen = [...document.querySelectorAll('.szene')];
const punkte = [...document.querySelectorAll('.punkte a')], tor = $('.tor-gross'), duenen = [...document.querySelectorAll('.hof .duenen path')], hinweis = $('.zug-hinweis');
const klemme = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), misch = (a, b, t) => a + (b - a) * t;
const weich = t => t * t * (3 - 2 * t);
const FARBEN = [0xcfae7c, 0x35507e, 0x5a5d63, 0xd9713f, 0xc9ced8, 0x8a7bc4];
const LETZTE = szenen.length - 1;

async function los() {
  const t = new Telefon($('#telefon'));
  const texturen = await Promise.all(szenen.map(s => t.laden(s.dataset.schirm)));
  let stand = 0, alt = 0, wach = false, start = null, schirm = -1, aktiv = -1, sichtbar = true;

  /* Tippen auf den blauen Knopf im AMRAP-Bildschirm zählt eine Runde. */
  let runden = 9;
  const amrap = 2, bild = texturen[amrap].image, blatt = document.createElement('canvas');
  blatt.width = bild.naturalWidth; blatt.height = bild.naturalHeight;
  const stift = blatt.getContext('2d'), e = blatt.width / 402, worte = szenen[amrap].dataset;
  t.beiTipp = uv => {
    if (Math.round(stand) !== amrap || uv.y < 0.09 || uv.y > 0.29) return;
    runden++;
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
    texturen[amrap] = t.textur(blatt);
    schirm = -1;
    druck = 1;
    wecken();
  };
  let druck = 0;

  const anfang = () => buehne.offsetTop - parseFloat(getComputedStyle(rahmen).top);
  const ziel = () => {
    const weg = buehne.offsetHeight - rahmen.offsetHeight;
    return klemme((scrollY - anfang()) / weg) * LETZTE;
  };
  // In der Mitte jedes Abschnitts ruht das Telefon, dazwischen dreht es sich.
  const rasten = s => { const i = Math.floor(s); return i + weich(klemme((s - i - 0.16) / 0.68)); };

  /* Auf schmalen Bildschirmen bekommt das Telefon den Platz, den der Text frei lässt. */
  let frei = [];
  const ring = $('.grossring');
  function messen() {
    const h = rahmen.clientHeight;
    frei = szenen.map((el, i) => {
      const text = $('.text', el);
      return i ? [20, h - 66 - text.offsetHeight - 18] : [text.offsetTop + text.offsetHeight + 22, h - 104];
    });
    // Der Ring von AMRAP liegt rund um das Telefon und endet über dem Text.
    const b = rahmen.clientWidth, [o, u] = frei[amrap], mass = Math.max(b / 1440, h / 900);
    ring.style.setProperty('--ry', `${450 + ((o + u) / 2 - h / 2) / mass}px`);
    ring.style.setProperty('--rr', `${Math.min(b * 0.42, (u - o) * 0.45) / mass}px`);
    tor.style.height = innerWidth <= 860 ? `${h * 0.87 - frei[0][0] + 8}px` : '';
  }
  function ort(i) {
    const hoch = t.sichtH, breit = t.sichtB;
    if (innerWidth <= 860) {
      const [oben, unten] = frei[i], h = rahmen.clientHeight;
      const gross = Math.min((unten - oben) / h * hoch * 0.95 / 15, breit * 0.62 / 7.2);
      return { x: 0, y: (0.5 - (oben + unten) / 2 / h) * hoch, gross, dreh: i % 2 ? 0.28 : -0.34, kipp: 0.04, roll: 0 };
    }
    const seite = szenen[i].classList.contains('rechts') ? -1 : 1;
    return { x: seite * breit * 0.21, y: hoch * 0.01, gross: hoch * (i === 0 ? 0.74 : 0.82) / 15, dreh: -seite * 0.42, kipp: 0.05, roll: seite * -0.035 };
  }

  function tuer(el, t2, i) {
    // Jede App öffnet sich als Tor, das hinter dem Telefon aufgeht.
    if (t2 <= 0) { el.style.visibility = 'hidden'; return; }
    el.style.visibility = 'visible';
    if (t2 >= 1) { el.style.clipPath = 'none'; return; }
    const b = rahmen.clientWidth, h = rahmen.clientHeight, a = ort(i - 1), z = ort(i);
    const mitte = b / 2 + misch(a.x, z.x, t2) / t.sichtB * b;
    const k = t2 * t2 * (3 - 2 * t2), halb = k * (Math.max(mitte, b - mitte) + 40);
    const oben = misch(h, -halb - 40, Math.pow(t2, 0.75));
    el.style.clipPath = `inset(${oben}px ${b - mitte - halb}px 0 ${mitte - halb}px round ${halb}px ${halb}px 0 0)`;
  }

  /* Oben und unten schließt die Bühne mit einer Farbe ab, in der auch Safari seine Leisten zeichnet. */
  const zahl = f => [1, 3, 5].map(i => parseInt(f.slice(i, i + 2), 16));
  const raender = szenen.map(el => {
    const w = $('.welt', el);
    if (!w) return { oben: zahl('#14263A'), unten: zahl('#E9B872') };
    w.style.setProperty('--rand-oben', w.dataset.oben);
    w.style.setProperty('--rand-unten', w.dataset.unten);
    return { oben: zahl(w.dataset.oben), unten: zahl(w.dataset.unten) };
  });
  const thema = $('meta[name=theme-color]');
  let letzte = '';
  function rand(i, f) {
    if (!sichtbar) return;
    if (innerWidth > 1080) { if (letzte) { letzte = ''; document.body.style.background = ''; thema.content = '#14263A'; } return; }
    const farbe = (seite, k) => `rgb(${raender[i][seite].map((x, n) => Math.round(misch(x, raender[i + 1][seite][n], k)))})`;
    const oben = farbe('oben', klemme((f - 0.7) / 0.3)), unten = farbe('unten', klemme((f - 0.12) / 0.4));
    if (oben + unten === letzte) return;
    letzte = oben + unten;
    buehne.style.setProperty('--oben', oben);
    buehne.style.setProperty('--unten', unten);
    document.body.style.background = oben;
    thema.content = oben;
  }

  function bildmalen(jetzt) {
    const dt = klemme((jetzt - alt) / 1000 || 0.016, 0, 0.05);
    alt = jetzt;
    start ??= jetzt;
    const soll = ziel();
    stand += (soll - stand) * (1 - Math.exp(-dt * 9));
    if (Math.abs(soll - stand) < 0.0005) stand = soll;
    const s = rasten(stand), i = Math.min(LETZTE - 1, Math.floor(s)), f = s - i;
    const a = ort(i), z = ort(i + 1), da = 1 - Math.pow(1 - klemme((jetzt - start) / 1500), 4);
    druck = Math.max(0, druck - dt * 5);
    const bogen = Math.sin(f * Math.PI);
    const jetztSchirm = Math.round(s);
    if (jetztSchirm !== schirm) { t.zeigen(texturen[jetztSchirm]); t.farbe(FARBEN[jetztSchirm]); schirm = jetztSchirm; }
    const selbst = t.malen({
      x: misch(a.x, z.x, f), y: misch(a.y, z.y, f) - (1 - da) * 5,
      gross: misch(a.gross, z.gross, f) * (1 - bogen * 0.13) * misch(0.55, 1, da) * (1 - druck * 0.025),
      dreh: misch(a.dreh, z.dreh, f) + f * Math.PI * 2 - (1 - da) * Math.PI * 2, kipp: misch(a.kipp, z.kipp, f) + bogen * 0.1, roll: misch(a.roll, z.roll, f)
    }, dt);

    szenen.forEach((el, n) => {
      const welt = $('.welt', el), text = $('.text', el), abstand = s - n;
      if (welt) {
        tuer(welt, klemme((abstand + 1 - 0.12) / 0.88), n);
        welt.style.setProperty('--w', klemme(abstand, -1, 1).toFixed(4));
      }
      const sicht = klemme(1 - Math.abs(abstand) * 3.2);
      text.style.visibility = sicht > 0 ? 'visible' : 'hidden';
      text.style.opacity = sicht;
      text.style.transform = `translateY(${(-abstand * 150).toFixed(1)}px)`;
    });
    // Das Tor kommt auf den Betrachter zu, die Dünen ziehen vorbei.
    const weg = klemme(s);
    tor.style.transform = `scale(${1 + weg * 1.1})`;
    duenen.forEach((d, n) => { d.style.transform = `translateY(${weg * (n + 1) * 26}px)`; });
    rand(i, f);
    hinweis.style.opacity = klemme(1 - s * 6) * klemme((jetzt - start - 1200) / 500);
    if (jetztSchirm !== aktiv) {
      aktiv = jetztSchirm;
      punkte.forEach((p, n) => n === aktiv ? p.setAttribute('aria-current', 'true') : p.removeAttribute('aria-current'));
    }
    if (sichtbar && (selbst || stand !== soll || druck > 0 || jetzt - start < 1800)) requestAnimationFrame(bildmalen);
    else wach = false;
  }
  function wecken() { if (!wach && sichtbar) { wach = true; alt = performance.now(); requestAnimationFrame(bildmalen); } }
  t.wecken = wecken;

  const springen = n => scrollTo({ top: anfang() + (buehne.offsetHeight - rahmen.offsetHeight) * n / LETZTE });
  punkte.forEach((p, n) => p.addEventListener('click', ev => { ev.preventDefault(); springen(n); }));
  $('.start .knopf').addEventListener('click', ev => { ev.preventDefault(); springen(1); });
  new IntersectionObserver(([x]) => { sichtbar = x.isIntersecting;
    if (!sichtbar) { letzte = ''; document.body.style.background = ''; thema.content = '#14263A'; }
    wecken();
  }).observe(rahmen);
  new ResizeObserver(() => { t.groesse(); messen(); wecken(); }).observe(rahmen);
  addEventListener('scroll', wecken, { passive: true });
  document.fonts.ready.then(() => { messen(); wecken(); });
  t.groesse();
  messen();
  stand = ziel();
  $('#telefon').addEventListener('webglcontextlost', () => wurzel.classList.remove('kino'));
  wecken();
}
if (wurzel.classList.contains('kino')) los().catch(f => { console.warn(f); wurzel.classList.remove('kino'); });
