// Startseite: Scrollen führt durch das Tor und von App zu App.
import { bewegung } from './bewegung.js';

const $ = (s, w = document) => w.querySelector(s), wurzel = document.documentElement;
const buehne = $('#buehne'), rahmen = $('.rahmen'), szenen = [...document.querySelectorAll('.szene')];
const punkte = [...document.querySelectorAll('.punkte a')], tor = $('.tor-gross'), duenen = [...document.querySelectorAll('.hof .duenen path')], hinweis = $('.zug-hinweis');
const klemme = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), misch = (a, b, t) => a + (b - a) * t;
const weich = t => t * t * (3 - 2 * t);
const ARTEN = ['start', 'flug', 'amrap', 'polster', 'dran', 'motor'];
const LETZTE = szenen.length - 1;

async function los() {
  let stand = 0, alt = 0, wach = false, aktiv = -1, sichtbar = true;
  // Jeder Abschnitt hat seinen eigenen Bildschirm, am Start steht er vor dem Sandtor.
  const bilder = szenen.map((el, i) => $(i ? '.bild' : '.buehne', el));
  const spiele = bilder.map((el, i) => bewegung(el, ARTEN[i], el.closest('.szene').dataset.rekord ? { rekord: el.closest('.szene').dataset.rekord, neu: el.closest('.szene').dataset.neu } : {}));

  const anfang = () => buehne.offsetTop - parseFloat(getComputedStyle(rahmen).top);
  const ziel = () => {
    const weg = buehne.offsetHeight - rahmen.offsetHeight;
    return klemme((scrollY - anfang()) / weg) * LETZTE;
  };
  // In der Mitte jedes Abschnitts ruht die Bühne, dazwischen öffnet sich das nächste Tor.
  const rasten = s => { const i = Math.floor(s); return i + weich(klemme((s - i - 0.16) / 0.68)); };

  /* Auf schmalen Bildschirmen bekommt der Bildschirm den Platz, den der Text frei lässt. */
  let frei = [];
  const ring = $('.grossring');
  function messen() {
    const h = rahmen.clientHeight, b = rahmen.clientWidth, schmal = innerWidth <= 860;
    frei = szenen.map((el, i) => {
      const text = $('.text', el);
      return i ? [20, h - 66 - text.offsetHeight - 18] : [text.offsetTop + text.offsetHeight + 22, h - 60];
    });
    bilder.forEach((el, i) => {
      const [oben, unten] = frei[i], seite = szenen[i].classList.contains('rechts') ? -1 : 1;
      const hoch = schmal ? Math.min((unten - oben) * 0.84, b * 0.52 * 1435 / 660) : h * (i ? 0.76 : 0.7);
      el.style.setProperty('--breit', `${hoch * 660 / 1435}px`);
      el.style.left = schmal ? '50%' : `${50 + seite * 21}%`;
      el.style.top = schmal ? `${(oben + unten) / 2}px` : '50%';
    });
    const [o, u] = frei[2], mass = Math.max(b / 1440, h / 900);
    ring.style.setProperty('--ry', `${450 + ((o + u) / 2 - h / 2) / mass}px`);
    ring.style.setProperty('--rr', `${Math.min(b * 0.42, (u - o) * 0.45) / mass}px`);
    tor.style.height = schmal ? `${h * 0.87 - frei[0][0] + 8}px` : '';
  }
  const mitte = i => {
    const seite = szenen[i].classList.contains('rechts') ? -1 : 1;
    return innerWidth <= 860 ? rahmen.clientWidth / 2 : rahmen.clientWidth * (0.5 + seite * 0.21);
  };

  function tuer(el, t2, i) {
    // Jede App öffnet sich als Tor.
    if (t2 <= 0) { el.style.visibility = 'hidden'; return; }
    el.style.visibility = 'visible';
    if (t2 >= 1) { el.style.clipPath = 'none'; return; }
    const b = rahmen.clientWidth, h = rahmen.clientHeight;
    const x = misch(mitte(i - 1), mitte(i), t2);
    const k = t2 * t2 * (3 - 2 * t2), halb = k * (Math.max(x, b - x) + 40);
    const oben = misch(h, -halb - 40, Math.pow(t2, 0.75));
    el.style.clipPath = `inset(${oben}px ${b - x - halb}px 0 ${x - halb}px round ${halb}px ${halb}px 0 0)`;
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
    const soll = ziel();
    stand += (soll - stand) * (1 - Math.exp(-dt * 9));
    if (Math.abs(soll - stand) < 0.0005) stand = soll;
    const s = rasten(stand), i = Math.min(LETZTE - 1, Math.floor(s)), f = s - i;
    const jetztSchirm = Math.round(s);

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
      const da = klemme(1 - Math.abs(abstand) * 2.2);
      bilder[n].style.visibility = da > 0 ? 'visible' : 'hidden';
      bilder[n].style.opacity = da;
      bilder[n].style.translate = `-50% calc(-50% + ${(-abstand * 90).toFixed(1)}px)`;
      spiele[n].setze(sichtbar && da > 0.6);
    });
    // Das Tor kommt auf den Betrachter zu, die Dünen ziehen vorbei.
    const weg = klemme(s);
    tor.style.transform = `scale(${1 + weg * 1.1})`;
    duenen.forEach((d, n) => { d.style.transform = `translateY(${weg * (n + 1) * 26}px)`; });
    rand(i, f);
    hinweis.style.opacity = klemme(1 - s * 6) * 1;
    if (jetztSchirm !== aktiv) {
      aktiv = jetztSchirm;
      punkte.forEach((p, n) => n === aktiv ? p.setAttribute('aria-current', 'true') : p.removeAttribute('aria-current'));
    }
    if (sichtbar && stand !== soll) requestAnimationFrame(bildmalen);
    else wach = false;
  }
  function wecken() { if (!wach && sichtbar) { wach = true; alt = performance.now(); requestAnimationFrame(bildmalen); } }

  const springen = n => scrollTo({ top: anfang() + (buehne.offsetHeight - rahmen.offsetHeight) * n / LETZTE });
  punkte.forEach((p, n) => p.addEventListener('click', ev => { ev.preventDefault(); springen(n); }));
  $('.start .knopf').addEventListener('click', ev => { ev.preventDefault(); springen(1); });
  new IntersectionObserver(([x]) => { sichtbar = x.isIntersecting;
    if (!sichtbar) { letzte = ''; document.body.style.background = ''; thema.content = '#14263A'; }
    if (!sichtbar) spiele.forEach(x => x.setze(false));
    wecken();
  }).observe(rahmen);
  new ResizeObserver(() => { messen(); wecken(); }).observe(rahmen);
  addEventListener('scroll', wecken, { passive: true });
  document.fonts.ready.then(() => { messen(); wecken(); });
  messen();
  stand = ziel();
  wecken();
}
if (wurzel.classList.contains('kino')) los().catch(f => { console.warn(f); wurzel.classList.remove('kino'); });
