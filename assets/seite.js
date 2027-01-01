// App-Seiten: der Bildschirm kommt auf die Art der App herein, die Knöpfe wechseln ihn.
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
const feld = document.querySelector('.dreh');
const ARTEN = { flightcards: 'flug', amrap: 'amrap', polster: 'polster', dran: 'dran', motordiary: 'motor' };
const WECHSEL = {
  flug: [{ transform: 'perspective(1200px) rotateY(0)' }, { transform: 'perspective(1200px) rotateY(90deg)' }, { transform: 'perspective(1200px) rotateY(-90deg)' }, { transform: 'perspective(1200px) rotateY(0)' }],
  dran: [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-14%)', opacity: 0 }, { transform: 'translateY(14%)', opacity: 0 }, { transform: 'none', opacity: 1 }],
  sonst: [{ opacity: 1 }, { opacity: 0, transform: 'scale(.95)' }, { opacity: 0, transform: 'scale(.95)' }, { opacity: 1 }]
};

async function los(art) {
  const { bewegung } = await import('./bewegung.js');
  const geraet = feld.querySelector('.geraet'), bild = geraet.querySelector('img');
  // Auf der App-Seite wählen die Knöpfe den Bildschirm, deshalb ohne zusätzliche Blätter.
  const eigen = feld.querySelector('.wahl, button') || document.querySelector('.wahl button');
  if (!eigen) {
    const b = bewegung(feld, art, { rekord: 'Rekord 11', neu: 'Rekord geknackt' });
    new IntersectionObserver(([x]) => b.setze(x.isIntersecting), { threshold: 0.35 }).observe(feld);
  }
  const knoepfe = [...document.querySelectorAll('.wahl button')];
  knoepfe.forEach(k => k.addEventListener('click', () => {
    knoepfe.forEach(x => x.setAttribute('aria-pressed', x === k));
    geraet.animate(WECHSEL[art] || WECHSEL.sonst, { duration: 620, easing: 'ease-in-out' });
    setTimeout(() => { bild.src = k.dataset.schirm; }, 300);
  }));
  if (knoepfe.length) knoepfe[0].parentElement.hidden = false;
}
const art = ARTEN[location.pathname.split('/').filter(Boolean).find(t => t in ARTEN)];
if (feld && art) {
  if (ruhig) {
    const knoepfe = [...document.querySelectorAll('.wahl button')];
    knoepfe.forEach(k => k.addEventListener('click', () => {
      knoepfe.forEach(x => x.setAttribute('aria-pressed', x === k));
      feld.querySelector('img').src = k.dataset.schirm;
    }));
    if (knoepfe.length) knoepfe[0].parentElement.hidden = false;
  } else los(art).catch(f => console.warn(f));
}
