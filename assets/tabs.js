// Auf schmalen Bildschirmen stecken die App-Tabs hinter einem Knopf.
{
  const leiste = document.querySelector('.studio'), nav = leiste.querySelector('nav'), knopf = document.createElement('button');
  const setzen = offen => { leiste.classList.toggle('offen', offen); knopf.setAttribute('aria-expanded', offen); };
  knopf.type = 'button';
  knopf.className = 'menue';
  knopf.textContent = 'Apps';
  nav.id = 'apps-menue';
  knopf.setAttribute('aria-controls', nav.id);
  nav.before(knopf);
  leiste.classList.add('mit-menue');
  setzen(false);
  knopf.addEventListener('click', () => setzen(!leiste.classList.contains('offen')));
  addEventListener('click', e => { if (!leiste.contains(e.target)) setzen(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && leiste.classList.contains('offen')) { setzen(false); knopf.focus(); } });
  addEventListener('pageshow', () => setzen(false));
}
