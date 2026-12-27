# Webseiten von Sandtor Studio

Veröffentlicht unter https://sandtorstudio.com/

- `index.html`, `index-en.html`: Startseite. Impressum und Datenschutz der Webseite liegen daneben.
- Ein Ordner je App. Die Adressen darin sind in App Store Connect eingetragen und müssen gleich bleiben.
- `assets/`: Stil, Schrift, Logo und Bilder. `assets/tabs.css` gestaltet die Leiste mit den App-Tabs.
- 3D-iPhone: `assets/telefon.js` baut es mit three.js, `assets/start.js` steuert die Fahrt auf der Startseite, `assets/seite.js` das iPhone auf den App-Seiten. Ohne WebGL oder bei reduzierter Bewegung erscheinen normale Bilder. Neue App auf der Startseite: `<section class="szene">` ergänzen, dazu einen Punkt in `.punkte`, eine Farbe in `FARBEN` (`start.js`) und die Höhe von `#buehne` (`style.css`).

Neue App: Ordner anlegen und den Tab in der Leiste (`<div class="studio">`) aller Startseiten sowie im Fuß ergänzen.

Geht eine App live: auf allen Seiten in der Leiste und auf ihrer Seite `stand bald` („Kommt bald“) durch `stand da` („Im App Store“) ersetzen und das Badge `assets/store-de.svg` / `store-en.svg` mit dem Store-Link einbauen. Das Badge ist Apples Original und darf nicht verändert werden.
