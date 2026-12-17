# Flowmay – Flow-Free-/Numberlink-Spiel für Kinder (Design)

Datum: 2026-12-16 · Status: umgesetzt (v1.1.0) · Repo: `mayd1981/flowmay`

## Warum

Ein neues, eigenes kleines Spiel für die Kinder (6–10 Jahre) neben Sudokumay
und Kakoomay: Numberlink / Flow Free – farbige Punkte mit Pfaden verbinden,
bis alle Paare verbunden sind und das ganze Gitter gefüllt ist. Es soll
sofort verständlich, ruhig (kein Timer-Druck, kein Game Over), offline
installierbar und rein lokal sein.

## Ziele / Nicht-Ziele

**Ziele**
- Spielbar mit Finger (Touch) und Maus; große Flächen, kein versehentliches
  Scrollen.
- Endlose, deterministische Level: Levelnummer → immer dasselbe Rätsel auf
  jedem Gerät. Start 4×4, später 5×5 bis 10×10.
- Kinderfreundlich: jedes Farbpaar hat zusätzlich ein Symbol (Form/Emoji),
  dadurch auch ohne Farbunterscheidung spielbar; weiche warme Optik (hell)
  plus Dunkel-Variante; sanfte Sieg-Animation.
- Sterne (★ gelöst, ★★ ohne Tipp, ★★★ ohne Tipp und ohne „Neu“),
  „Tipp“-Funktion, „Zurück“ (Undo) und „Neu“ (alle Pfade löschen).
- Lokaler Fortschritt und **lokale Bestenliste**: pro Level Sterne und
  Bestzeit, Levelauswahl mit Sternen/Bestzeiten, „Neue Bestzeit!“ im
  Sieg-Overlay; aktueller Versuch wird gespeichert (Fortsetzen nach Reload).
- Installierbare PWA (Manifest, Service Worker, Icons) wie Sudokumay,
  offline spielbar.
- Barrierefrei: Tastatursteuerung (Pfeiltasten + Enter/Leertaste), Ansagen
  über Live-Region, Fokusfalle in Overlays, Kontraste geprüft, 320 px und
  200 % Textgröße ohne horizontales Scrollen, `prefers-reduced-motion`.

**Nicht-Ziele**
- Keine Konten, kein Server, keine Online-Bestenliste (bewusst lokal).
- Kein Level-Editor, kein Teilen, keine Werbung/In-App-Käufe.
- Kein Zeitdruck: Während des Spiels läuft keine sichtbare Uhr; die Zeit wird
  nur still gemessen und nach dem Sieg als Bestzeit gezeigt.
- Kein Anspruch auf eindeutige Lösungen (jede gültige Vollabdeckung gewinnt);
  das senkt Frust bei Kindern und vereinfacht den Generator.

## Constraints

- Ein-Datei-App: `index.html` enthält HTML + CSS + JS inline; keine
  externen Bibliotheken, Schriften oder Bilder. PWA-Dateien daneben:
  `manifest.webmanifest`, `sw.js`, `version.js`, `icons/`.
- Deutsche UI; alle sichtbaren Texte kindgerecht kurz.
- Kein Kopieren von Code aus `thomasahle/numberlink` (AGPL-3.0). Das Repo
  dient nur als Ideen-/Qualitätsreferenz (siehe unten); die JS-Implementierung
  entsteht eigenständig und ohne Fremdcode.
- localStorage-Schlüssel: `flowmay.v1`.
- Versionierung wie Sudokumay: `version.js` (`FLOWMAY_VERSION`), bei jeder
  Änderung an ausgelieferten Dateien hochzählen; Service Worker cached
  `./`, `./index.html`, `manifest.webmanifest`, `version.js`, Icons.
- GitHub Pages aus `main`/Root: https://mayd1981.github.io/flowmay/
- Spielstand-Version im Seed: `GENERATOR_VERSION = 1`; wird der Generator
  später geändert, hochzählen (alte Level bleiben dann nicht identisch, das
  ist bewusst so dokumentiert).
- Tests: `tests/flowmay-core.test.js` (Node, reine Kernlogik) im Repo;
  Browser-/Playwright-Tests außerhalb im temp-Ordner
  `C:/Users/denni/AppData/Local/Temp/pw/`.

## Referenz `thomasahle/numberlink`

Das verlinkte Repo (Go/Python, AGPL-3.0) erzeugt/löst Numberlink-Puzzles mit
Ideen wie: keine „Loops ohne Endpunkt“, keine direkt benachbarten Paare,
kein Pfad mit drei gleichen Nachbarn (Selbstberührung), „pseudo-eindeutige“
Rätsel. Wir übernehmen **keinen Code**, sondern nur die Qualitätsideen in
unserem eigenen JS-Generator:
- Der Generator baut eine zufällige Hamilton-Pfad-Abdeckung des Gitters
  (jede Zelle genau einmal) und schneidet sie in Pfade der Länge ≥ 2.
- Ablehnung/Neuwurf, wenn ein Paar direkt nebeneinander liegt (zu trivial)
  oder zwei gleiche Pfade sich an einer Stelle „selbst berühren“ (drei
  Nachbarn derselben Farbe) – soweit mit geringem Aufwand prüfbar.
- Keine Unikatsprüfung (kein Backtracking-Solver nötig); der konstruierte
  Lösungspfad ist immer gültig und deckt alle Zellen ab.

## Ansätze (entschieden)

- **Rätselquelle:** (A) handgeschriebene Level (endlich, pflegeintensiv) vs.
  (B) deterministischer Seed-Generator (gewählt: endlos, gleiches Level auf
  allen Geräten, garantiert lösbar durch Konstruktion).
- **Darstellung:** HTML-Gitter + SVG-Overlay für Rohre/Punkte (gewählt:
  scharfe runde Rohre, einfache DOM-Zugänglichkeit) vs. Canvas (schwerer
  testbar/barrierefrei).
- **Eingabe:** Pointer Events mit Koordinaten→Zelle (gewählt: Touch, Maus,
  Stift einheitlich) plus Tastaturmodus.
- **Hosting:** eigenes Repo `mayd1981/flowmay` + GitHub Pages (gewählt vom
  Nutzer) statt zweiter Seite im Sudokumay-Repo.
- **Bestenliste:** rein lokal (vom Nutzer gewählt) statt Apps Script.

## Level & Generator

- **Größenplan** (Level → Größe/Paare):
  - 1–6: 4×4, 3 Paare (Level 1–2: 3 Paare, danach 4×4 mit 3–4 Paaren)
  - 7–15: 5×5, 4–5 Paare
  - 16–30: 6×6, 5–6 Paare
  - 31–55: 7×7, 6–7 Paare
  - 56–60: 8×8, 7–8 Paare
  - 61–70: 9×9, 8–9 Paare
  - ab 71: 10×10, 9–10 Paare (endlos weiter mit wechselnden Seeds)
  Innerhalb eines Bereichs variiert die Paarzahl deterministisch mit dem
  Level (z. B. `min + (level % span)`), damit die Schwierigkeit langsam
  steigt. 4×4 startet extra leicht (kurze Pfade, 3 Paare).
- **Seed:** `seed = hash(GENERATOR_VERSION, level)` (z. B. mulberry32-PRNG,
  Seed = `level * 2654435761 ^ 0x9e3779b9` mit `>>> 0`).
- **Hamilton-Pfad:** randomisierter DFS/Warnsdorff mit Backtracking auf dem
  n×n-Gitter (n ≤ 10; Rekursionstiefe ≤ 100), maximal 200 Versuche; danach
  garantierter Pfad.
- **Schnitt in K Pfade:** Längen zufällig ≥ 2, Summe = n²; K aus
  Größenplan; jede Zelle gehört zu genau einem Pfad.
- **Qualitätsfilter** (einfach, mit Retry): kein Pfad der Länge 2, dessen
  Endpunkte nebeneinander liegen? (bei Länge 2 sind sie immer benachbart –
  Länge 2 ist okay als sehr leichtes Level, aber nicht gehäuft); Regel:
  - mindestens die Hälfte der Pfade hat Länge ≥ 3 (bei n² ≥ 16),
  - keine zwei Endpunkte desselben Pfads orthogonal benachbart, wenn die
    Pfadlänge > 2 ist (sonst wirkt das Rätsel trivial),
  - kein Pfad mit 3 orthogonalen Nachbarn derselben Farbe (Selbstberührung)
    in der Lösung.
  Wenn ein Versuch die Filter nicht erfüllt: neuer Schnitt (bis 50×), sonst
  neuer Hamilton-Pfad.
> **Umsetzungshinweis (v1.1.0):** Der Schnitt eines zufälligen Hamilton-Pfads
> scheiterte praktisch immer am Selbstberührungsfilter. Der Generator erzeugt
> stattdessen verschachtelte L-Rahmen (zufällige Ecken) plus eine zufällige
> 4×4-Basispartition aus induzierten Pfaden (Exact Cover, gecacht), danach
> zufällige Symmetrie, Farbpermutation und Pfadrichtung. Ergebnis erfüllt alle
> Filter, ist deterministisch und schnell (< 50 ms/Level); die Muster sind
> stärker rahmenförmig als frei wirkende Numberlink-Puzzles. Größere Gitter
> (9×9/10×10) entstehen aus mehr L-Rahmen um dieselbe 4×4-Basis.

- **Farben/Symbole:** 10 feste Paare aus Farbe + Symbol:
  `★ ● ▲ ■ ◆ ♥ ✚ ✿ ♠ ♣` (Reihenfolge je Level gemischt, erste K Paare).
  Jedes Symbol sitzt in beiden Endpunkt-Kreisen (weiße/dunkle Glyphe mit
  ≥ 3 : 1 Kontrast); Rohre nutzen dieselbe Farbe mit ≥ 3 : 1 gegen das
  Spielfeld. Symbole sind der nicht-farbliche Unterscheidungsträger.

## Spielregeln & Bedienung

- Gitter n×n; jedes Farbpaar hat zwei Endpunkte; Ziel: alle Paare mit einem
  Pfad verbinden **und** jede Zelle ist von genau einem Pfad belegt.
- Pfade laufen orthogonal von Zelle zu Zelle, dürfen sich nicht kreuzen und
  keine Zelle doppelt belegen; eigene Endpunkte schließen den Pfad ab.
- **Ziehen (Pointer):**
  - `pointerdown` auf Endpunkt einer Farbe: vorhandenen Pfad dieser Farbe
    löschen und neu ab diesem Endpunkt beginnen (Tippen ohne Ziehen löscht
    den Pfad → Standard-Flow-Verhalten).
  - `pointerdown` auf eine Pfadzelle: Pfad bis zu dieser Zelle kürzen und
    von dort weiterziehen (Endpunkt wird wieder frei, falls er abgeschnitten
    wurde).
  - `pointermove`: Zelle aus Zeigerposition relativ zum Spielfeld berechnen
    (`floor((x-left)/breite*n)`), nur orthogonale Nachbarn akzeptieren:
    - freie Zelle → anhängen; anderer Endpunkt derselben Farbe → abschließen;
    - vorletzte Zelle → zurücknehmen (Rückwärtsziehen);
    - frühere Zelle desselben Pfads → Pfad bis dorthin kürzen;
    - fremde Pfadzelle/fremder Endpunkt → ignorieren.
  - `pointerup`/`pointercancel`: Zug beenden, Sieg prüfen. `setPointerCapture`
    und `touch-action:none` auf dem Brett; `preventDefault` bei `pointerdown`.
- **Buttons:** „Tipp“ (zeigt 2,5 s gestrichelt den Lösungspfad eines Paares,
  dessen aktueller Pfad von der Lösung abweicht; markiert `usedHint`),
  „Zurück“ (Undo der letzten Pfadänderung/Geste, max. 50 Schritte; frei,
  kostet keine Sterne), „Neu“ (alle Pfade löschen, markiert `usedReset`),
  „Level“ (öffnet Levelauswahl; laufender Versuch bleibt gespeichert).
- **Sieg:** alle Paare verbunden und alle n² Zellen belegt. Sonst, wenn alle
  Paare verbunden aber Zellen leer: freundlicher Hinweis „Fast! Es sind noch
  N Felder leer.“ + freie Zellen pulsieren dezent (reduced-motion: statisch
  umrandet).
- **Sterne:** 1★ gelöst; 2★ ohne „Tipp“; 3★ ohne „Tipp“ und ohne „Neu“.
  Bestwert wird gespeichert (`max(stars)`), Bestzeit `min(bestTime)`.
- **Zeit:** still gemessen (Start bei Levelbeginn, Pause bei Overlay/Tab
  verborgen), nur nach dem Sieg angezeigt; kein sichtbarer Timer beim Spielen.
- **Tastatur:** Brett ist ein Fokus-Gitter (`role=grid`, Zellen als
  `gridcell` mit Label „Zeile r, Spalte c, …“). Pfeiltasten bewegen den
  Cursor; Enter/Leertaste auf einem Endpunkt startet/übernimmt dessen Pfad;
  im Zeichenmodus verlängert jede Pfeiltaste den Pfad in die Nachbarzelle
  (gleiche Regeln wie Ziehen), Enter/Leertaste beendet den Zug, Escape
  bricht ab. Buttons sind normal per Tab erreichbar; Overlays fangen den
  Fokus (Fokusfalle, Escape schließt, Fokus kehrt zurück).

## Datenmodell & lokale Bestenliste

`localStorage['flowmay.v1']` (JSON, defensiv geparst; kaputte Daten werden
ignoriert):
```json
{
  "version": 1,
  "levels": { "1": { "stars": 3, "bestTime": 42 }, "2": { "stars": 2, "bestTime": 75 } },
  "current": {
    "level": 7, "paths": [[0,1,2], [5,6]], "usedHint": false, "usedReset": false,
    "elapsed": 23
  },
  "theme": "auto"
}
```
- `levels` = lokale Bestenliste: pro Level beste Sterne und Bestzeit.
- **Levelauswahl-Overlay:** Raster der freigeschalteten Level (Level 1 und
  jedes Level, dessen Vorgänger Sterne hat; das nächste Level ist immer
  sichtbar), je Knopf Levelnummer + Sterne + Bestzeit (falls vorhanden);
  Kopfzeile „X Level · Y ★“. „Weiter“ startet das niedrigste Level ohne
  Sterne (bzw. nächstes Level nach dem gerade gelösten).
- **Sieg-Overlay:** „Super! ⭐⭐⭐“, Zeit, „Bestzeit: m:ss“ bzw. „Neue
  Bestzeit!“, Buttons „Weiter“ (primär), „Nochmal“, „Level“.
- **Kopfzeile:** „Flowmay“, aktuelles Level + Größe, Sterne-Gesamtstand,
  Button „Level“.
- Aktueller Versuch (`current`) wird bei jeder Pfadänderung und beim
  Verlassen gespeichert; beim Laden wird er wiederhergestellt (Level, Pfade,
  Flags, Zeit). Nach dem Sieg wird `current` geleert.
- Kein Server; kein Netzwerk nötig (außer PWA-Update).

## Optik & Themes

- Zwei Paletten in einem `THEMES`-Objekt (wie Sudokumay): **hell** (warm,
  cremiger Hintergrund, weiße Karten, große Rundungen, kindlich) und
  **dunkel**; Umschaltung automatisch per `prefers-color-scheme`
  (kein Theme-Picker in v1). Tokens: `bg`, `panel`, `board`, `grid`,
  `text`, `muted`, `line`, `accent`, `good` (Sterne/Tipp), plus 8 Rohrfarben
  und `pipe-ink` (Symbolfarbe auf Endpunkten).
- Kontrastziele (geprüft per Test, beide Themes):
  - Text auf Hintergrund/Panel ≥ 4,5 : 1; Linien/Ränder ≥ 3 : 1;
  - jede Rohrfarbe gegen Spielfeld ≥ 3 : 1 und untereinander gut
    unterscheidbar (zusätzlich Symbole);
  - Symbolfarbe auf jeder Rohrfarbe ≥ 4,5 : 1 (Glyphe klein);
  - Fokusring ≥ 3 : 1 gegen angrenzende Flächen.
- SVG-Rohre: `stroke-width` ~ Zellgröße × 0,42, `stroke-linecap/linejoin:
  round`; Endpunkte als Kreise mit Symbol; gestrichelter Tipp-Geist.
- `prefers-reduced-motion`: keine Konfetti-/Puls-Animationen.
- Layout mobil-first, max. 520 px, Brett quadratisch (`aspect-ratio:1/1`),
  Buttons mindestens 44 px hoch; 320 px & 200 % Text ohne horizontales
  Scrollen.

## PWA & Repo

Repo `mayd1981/flowmay` (GitHub Pages aus `main`/Root):
- `index.html` – das Spiel (Single-File-Kern)
- `manifest.webmanifest` – Name „Flowmay“, `standalone`, Start `./`,
  Theme-Farbe, Icons
- `sw.js` + `version.js` – Cache-first wie Sudokumay (`flowmay-<version>`)
- `icons/` – `icon.svg`, `icon-192.png`, `icon-512.png`,
  `icon-maskable-512.png` (Motiv: bunte Punkte mit verbundenem Pfad)
- `tests/flowmay-core.test.js` – Node-Tests der reinen Kernlogik
- `docs/superpowers/specs/…` – dieses Design

Kernlogik wird im Skript als eigenständiger `CORE`-Block organisiert und am
Ende für Node-Tests exportiert (`if (typeof module !== 'undefined' &&
module.exports) module.exports = CORE;`); die Browser-Initialisierung läuft
nur, wenn `document` existiert. So testet Node den Generator/die Regeln
direkt, ohne DOM.

## Testplan

- **Node-Tests (`tests/flowmay-core.test.js`):**
  - Level 1–300 deterministisch (zweimal gleicher Seed → identisches Level);
  - Größen-/Paar-Schema je Levelbereich;
  - Lösung gültig: alle Zellen genau einmal belegt, Pfade orthogonal
    zusammenhängend, Endpunkte stimmen, Länge ≥ 2, keine Selbstberührung;
  - Qualitätsfilter greifen (keine trivialen Paare);
  - `checkWin` (alle Paare verbunden + Vollabdeckung) positiv/negativ;
  - Sterneberechnung, Bestzeit-/Bestwert-Merge, defensives Parsen von
    Speicherdaten.
- **Browser-Tests (temp Playwright):**
  - Ziehen vom Endpunkt über Nachbarzellen zeichnet Pfad; Loslassen beendet;
    Rückwärtsziehen kürzt; Ziehen auf fremde Farbe wird ignoriert;
    Tippen auf Endpunkt löscht Pfad; Ziehen auf Pfadzelle kürzt;
    Neu/Zurück/Tipp inkl. Sterneauswirkung;
  - Sieg-Overlay, Sterne, Bestzeit „Neue Bestzeit!“, Level freigeschaltet,
    „Weiter“ startet nächstes Level; Levelauswahl zeigt Sterne/Bestzeiten;
  - Fortsetzen nach Reload (aktueller Versuch inkl. Pfade, Flags, Zeit);
  - kaputte localStorage-Daten → Spiel startet trotzdem;
  - Tastaturmodus (Pfeile + Enter, Escape);
  - axe-Core 0 Verstöße auf Hauptansicht, Levelauswahl und Sieg-Overlay
    (hell + dunkel), Kontrast-Test der Tokens, 320 px und 200 % Text;
  - offline laden (Service Worker), Manifest/Icons 200, Live-Check auf
    GitHub Pages.
- **Regression/Deploy:** Version in `version.js` hochzählen, Push auf
  `main`, Pages-Build abwarten, Live-Smoke (Level 1 spielbar, keine
  Page-Errors, SW-Cache passend).

## Was der Builder entscheidet / offen

- Genaue SVG-Koordinaten/Optik (Rundungen, Schatten) im Rahmen der Tokens.
- Exakte Hamilton-Pfad-Heuristik (Warnsdorff + Backtracking) solange der
  Generator deterministisch, schnell (< 50 ms pro Level) und filterkonform
  ist.
- Konkrete Farbtöne der 8 Rohrfarben (Kontrastziele siehe oben).
- Offen für später (nicht Teil dieses Designs): tägliches Rätsel,
  Familien-Bestenliste, weitere Themes, Level-Editor.
