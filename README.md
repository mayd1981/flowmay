# Flowmay

Flowmay ist ein kindgerechtes Flow-Free-/Numberlink-Rätselspiel (wie „Flow Free“):
Farbige Punkte mit Symbolen werden mit Pfaden verbunden, bis alle Paare verbunden
sind und das ganze Gitter gefüllt ist. Kein Timer-Druck, kein Game Over, keine
Werbung, kein Konto – einfach spielen.

**Spielen:** https://mayd1981.github.io/flowmay/

## Funktionen

- **Endlose, deterministische Level:** Levelnummer → immer dasselbe Rätsel auf jedem
  Gerät. Start 4×4, dann 5×5 bis 10×10 mit steigender Paarzahl (Level 1–300+).
- **Kinderfreundlich:** jedes Farbpaar hat zusätzlich ein eigenes Symbol
  (★ ● ▲ ■ ◆ ♥ ✚ ✿ ♠ ♣) – auch ohne Farbunterscheidung spielbar; große Flächen;
  warme helle Optik, Dunkel-Modus automatisch je nach Gerät; respektiert
  „Bewegung reduzieren“.
- **Sterne:** ★ gelöst, ★★ ohne „Tipp“, ★★★ ohne „Tipp“ und ohne „Neu“.
- **Auch ohne Lesen bedienbar:** große Symbole auf allen Buttons (Zurück-Pfeil,
  Glühbirne für Tipp, Neustart für Neu, Weiter-Pfeil u. a.) und große
  Levelnummern in der Levelauswahl.
- **Größen:** 4×4, 5×5, 6×6, 7×7, 8×8 (Level 56–60), 9×9 (61–70),
  ab Level 71 endlos 10×10 mit 9–10 Paaren.
- **Hilfen:** „Tipp“ zeigt kurz den Lösungspfad eines Paares; „Zurück“ (Undo);
  „Neu“ leert alle Pfade. Wenn alle Paare verbunden sind, aber noch Felder leer
  sind, hilft „Fast! Es sind noch N Felder leer.“
- **Lokale Bestenliste:** Sterne und Bestzeit pro Level werden nur auf dem Gerät
  gespeichert; laufender Versuch wird beim Neuladen fortgesetzt. Kein Server,
  kein Netzwerk nötig.
- **Installierbare PWA:** offline spielbar; Manifest, Service Worker und Icons
  liegen im Repo.

## Auf dem Handy installieren

- **Android (Chrome):** Seite öffnen → Menü (⋮) → „App installieren“ bzw.
  „Zum Startbildschirm hinzufügen“.
- **iPhone (Safari):** Seite öffnen → Teilen-Symbol → „Zum Home-Bildschirm“.

Danach startet Flowmay wie eine eigene App und funktioniert auch ohne Internet.
Nach einem Update einmal neu laden, damit der Offline-Speicher die neue Fassung holt.

## Datenschutz

Alles bleibt lokal: Fortschritt/Stand (`flowmay.v1`) und Service-Worker-Cache
liegen auf dem Gerät. Es werden keine Daten an einen Server gesendet.

## Entwicklung

- **Ein-Datei-Spiel:** `index.html` enthält HTML, CSS und JS inline (keine
  Bibliotheken, keine externen Schriften/Bilder).
- **Kernlogik:** `CORE` im Skript (Level-Generator, Regeln, Sterne, Bestzeit-Merge,
  Speicher-Sanitizing) ist auch für Node-Tests exportiert.
- **PWA-Dateien:** `manifest.webmanifest`, `sw.js`, `version.js`, `icons/`.
- **Tests (im Repo):**
  ```bash
  node --test tests/flowmay-core.test.js tests/flowmay-contrast.test.js tests/flowmay-pwa.test.js
  ```
- **Versionierung:** Bei jeder Änderung an ausgelieferten Dateien in `version.js`
  die Version erhöhen (z. B. `1.0.1`), damit der Service Worker den neuen Cache
  `flowmay-<version>` anlegt und alte eigene Caches löscht (Caches anderer Apps
  derselben Origin bleiben erhalten). Der Level-Generator trägt
  `GENERATOR_VERSION`; eine Erhöhung ändert bewusst alle Level-Seeds.
- **Deploy:** GitHub Pages aus `main` / Root.
