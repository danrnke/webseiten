// Holt auf schmalen Bildschirmen den aktiven Tab ins Bild.
{
  const tab = document.querySelector('.studio [aria-current]');
  if (tab) tab.parentElement.scrollLeft = tab.offsetLeft - (innerWidth - tab.offsetWidth) / 2;
}
