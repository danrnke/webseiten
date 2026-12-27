// Abschnitte gleiten beim Scrollen herein, der AMRAP-Nachbau neigt sich zur Maus.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const teile = document.querySelectorAll('.gilt h2, .gilt dl > div, .kontakt > *, .mehr h2, .mehr dl > div, .bilder figure, .hilfe > *');
  const seher = new IntersectionObserver(liste => {
    for (const x of liste) if (x.isIntersecting) { x.target.classList.add('da'); seher.unobserve(x.target); }
  }, { rootMargin: '0px 0px -8%' });
  teile.forEach(el => {
    el.classList.add('auf');
    el.style.setProperty('--d', `${[...el.parentElement.children].indexOf(el) % 4 * 0.09}s`);
    seher.observe(el);
  });
  document.documentElement.classList.add('lebt');

  const handy = document.querySelector('.runden .geraet');
  if (handy && matchMedia('(hover: hover)').matches) {
    handy.style.transition = 'transform .25s ease-out';
    addEventListener('pointermove', e => {
      const r = handy.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) / innerWidth, y = (e.clientY - r.top - r.height / 2) / innerHeight;
      handy.style.transform = `perspective(1100px) rotateY(${x * 22}deg) rotateX(${-y * 14}deg)`;
    }, { passive: true });
  }
}
