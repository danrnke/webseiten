// Der AMRAP-Bildschirm auf der Startseite zählt wirklich.
{
  const feld = document.querySelector('[data-amrap]');
  const el = name => feld.querySelector(`[data-${name}]`);
  const text = feld.dataset;
  const GESAMT = 720, REKORD = 11, UMFANG = 2 * Math.PI * 46;
  let runden = 9, rest = 252, takt = null;

  function zeigen() {
    el('zeit').textContent = `${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, '0')}`;
    el('bogen').style.strokeDashoffset = UMFANG * (1 - rest / GESAMT);
    el('bogen').style.stroke = rest <= 60 ? '#FF453A' : rest <= 180 ? '#FF9F0A' : '#0A84FF';
    el('zahl').textContent = runden;
    const neu = runden > REKORD;
    el('zaehler').classList.toggle('neu', neu);
    el('rekord').textContent = neu ? text.neu : text.rekord;
    const tempo = (GESAMT - rest) / runden;
    el('ziel').textContent = runden > 1 && rest > 0 ? `${text.ziel} ${runden + Math.floor(rest / tempo)}` : '';
    el('plus').disabled = rest === 0;
    if (rest === 0) el('wort').textContent = text.um;
  }
  function laufen() {
    if (takt || rest === 0) return;
    el('pause').textContent = text.pause;
    takt = setInterval(() => { rest--; if (rest === 0) anhalten(); zeigen(); }, 1000);
  }
  function anhalten() {
    clearInterval(takt);
    takt = null;
    if (rest > 0) el('pause').textContent = text.weiter;
  }
  el('plus').addEventListener('click', () => { runden++; laufen(); zeigen(); });
  el('minus').addEventListener('click', () => { if (runden > 0) runden--; zeigen(); });
  el('pause').addEventListener('click', () => takt ? anhalten() : laufen());
}
