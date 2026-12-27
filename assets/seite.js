// App-Seiten: ein iPhone zum Drehen, die Knöpfe wechseln den Bildschirm.
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;

async function los(feld) {
  const { Telefon } = await import('./telefon.js');
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  feld.prepend(canvas);
  const t = new Telefon(canvas), knoepfe = [...document.querySelectorAll('.wahl button')];
  t.farbe(Number(feld.dataset.farbe));
  let naechste = await t.laden(feld.querySelector('img').src);
  t.zeigen(naechste);
  let drehung = -Math.PI * 2, ziel = 0, alt = 0, wach = false, sichtbar = true;

  function malen(jetzt) {
    const dt = Math.min(0.05, Math.max(0, (jetzt - alt) / 1000 || 0.016));
    alt = jetzt;
    drehung += (ziel - drehung) * (1 - Math.exp(-dt * 3.6));
    if (Math.abs(ziel - drehung) < 0.001) drehung = ziel;
    // Gewechselt wird, während die Rückseite zu sehen ist.
    if (ziel - drehung < Math.PI) t.zeigen(naechste);
    const gross = Math.min(t.sichtH * 0.86 / 15, t.sichtB * 0.62 / 7.2), schritt = scrollY / innerHeight;
    const selbst = t.malen({ gross, dreh: drehung - 0.4 + schritt * 0.7, kipp: 0.05 + schritt * 0.1, roll: -0.03 }, dt);
    if (sichtbar && (selbst || drehung !== ziel)) requestAnimationFrame(malen);
    else wach = false;
  }
  function wecken() { if (!wach && sichtbar) { wach = true; alt = performance.now(); requestAnimationFrame(malen); } }
  t.wecken = wecken;
  knoepfe.forEach(k => {
    t.laden(k.dataset.schirm);
    k.addEventListener('click', async () => {
      knoepfe.forEach(x => x.setAttribute('aria-pressed', x === k));
      naechste = await t.laden(k.dataset.schirm);
      ziel += Math.PI * 2;
      wecken();
    });
  });
  if (knoepfe.length) knoepfe[0].parentElement.hidden = false;
  new IntersectionObserver(([x]) => { sichtbar = x.isIntersecting; wecken(); }).observe(feld);
  new ResizeObserver(() => { t.groesse(); wecken(); }).observe(canvas);
  addEventListener('scroll', wecken, { passive: true });
  canvas.addEventListener('webglcontextlost', () => feld.classList.remove('an'));
  t.groesse();
  feld.classList.add('an');
  wecken();
}
const feld = document.querySelector('.dreh');
if (feld && !ruhig) los(feld).catch(f => { console.warn(f); feld.classList.remove('an'); });
