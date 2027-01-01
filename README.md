# Webseiten von Sandtor Studio

Veröffentlicht unter https://sandtorstudio.com/

- `index.html`, `index-en.html`: Startseite. Impressum und Datenschutz der Webseite liegen daneben.
- Ein Ordner je App. Die Adressen darin sind in App Store Connect eingetragen und müssen gleich bleiben.
- `assets/`: Stil, Schrift, Logo und Bilder. `assets/tabs.css` gestaltet die Leiste mit den App-Tabs.
- 3D-Telefon (neutral, kein nachgebautes iPhone): `assets/telefon.js` baut es mit three.js, `assets/start.js` steuert die Fahrt auf der Startseite, `assets/seite.js` das Telefon auf den App-Seiten. Ohne WebGL oder bei reduzierter Bewegung erscheinen normale Bilder. Neue App auf der Startseite: `<section class="szene">` ergänzen, dazu einen Punkt in `.punkte`, eine Farbe in `FARBEN` (`start.js`) und die Höhe von `#buehne` (`style.css`).

Neue App: Ordner anlegen und den Tab in der Leiste (`<div class="studio">`) aller Startseiten sowie im Fuß ergänzen.

Geht eine App live: auf allen Seiten in der Leiste und auf ihrer Seite `stand bald` („Kommt bald“) durch `stand da` („Im App Store“) ersetzen und das Badge `assets/store-de.svg` / `store-en.svg` mit dem Store-Link einbauen. Das Badge ist Apples Original und darf nicht verändert werden.

## Nutzungsrechte

Nur verwenden, was die Bedingungen klar erlauben. Keine nachgebauten Apple-Geräte (auch nicht in 3D oder als Zeichnung), keine Kartenbilder ohne klare Erlaubnis. Schrift Outfit: OFL (`assets/fonts/OFL.txt`). three.js: MIT (`assets/three-LICENSE.txt`). Badge: Apples Original.
