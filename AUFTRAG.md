# Übergabe-Prompt: Die Mathewerkstatt (Brüche, Zufall, Geometrie, Klasse 5–13)

Erst lesen, dann `git pull`, dann am Stand im Repo weiterarbeiten. Verbindlich: `DESIGNREGELN.md` und `MATHE-PRUEFLISTE.md` im Repo hinnerk-1/nw-lernseiten. Entstanden am 12.12.2026 aus Bruch-, Zufalls- und Geometriewerkstatt (deren Pages sind abgeschaltet; dieses Repo hieß vorher `zufallswerkstatt`).

## Ziel
Ein großes Modell erklärt Mathematik zum Anfassen. **Nur erklären**, keine Übungen. Jede Fehlvorstellung aus `RECHERCHE.md` widerlegt das Modell selbst; die Karten „Stimmt das?“ stellen nur den passenden Fall ein.

## Aufbau
- Links das Modell auf der Schiefertafel (SVG): Etikett oben links, darunter Werte-Streifen (höchstens vier) und Erklärsatz.
- Rechts das Pult: Bereich → Ansicht → Einstellungen → Alltagsszene (zeigt dieselbe Zahl/Form wie das Modell).
- **Anfassen im Modell** (zusätzlich zu den Reglern): `data-klick` (Antippen, `klick(k)`), `data-griff` (Ziehpunkt, `griff(name, x, y, phase)`), `MW.stepper` (− Wert +), Hinweis oben rechts über `tipp`. Am Handy steht das Pult direkt unter dem Modell.
- Unten „Stimmt das?“ für den gewählten Bereich. Sprungadresse `#bereich/ansicht`, z. B. `#geo/dreieck`.

## Bereiche und Ansichten
- **Brüche** (`bruch.js`): Bruch (Schokoladentafel + Zahlenstrahl, Erweitern/Kürzen), Vergleich (zwei Tafeln, Hauptnenner), Rechnen (A + B mit falschem Ergebnis, A · B als Fläche), Prozent (Prozentstreifen, + dann −, Prozentpunkte).
- **Zufall** (`zufall.js`): Zufall (Münze/Würfel/Urne, letzte Würfe als Gegenstände, Anteil, Verlauf, Serien-Check), Baum (Pfade antippen), Test (1000 Personen nach Testergebnis sortiert, Vierfeldertafel), Binomial.
- **Geometrie** (`geometrie.js`): Dreieck (Ecken ziehen, Winkel im Halbkreis, Höhen, Seitenquadrate), Vierecke (Haus der Vierecke, Drehung), Maßstab (Quadrat und Würfel mit Originalraster), Umfang (Beet mit Zaun, Flächenkurve).

## Gestaltung
Papiergrund #ebe5d9, Schiefertafel #1b2528 mit Kreide #f3efe6; Farben im Modell: A/α #ff8f70, B #c4a7ff, Gold #f6c453, Mint #67d4b1, Himmel #78b6ff. Schriften: Bricolage Grotesque (Titel), Figtree (Text), STIX Two Text (Brüche, Formeln), DM Mono (Zahlen). Keine Versatzschatten, Tiefe über Licht. Bereichsfarbe nur am gewählten Bereich.

## Technik
Statisch ohne Build: `index.html`, `style.css`, `kern.js` (Werkzeuge, Register), je Bereich eine Datei, `app.js` (Oberfläche). Eine neue Ansicht ist ein Objekt mit `etikett`, `erklaer`, `svg(W, H)`, `werte`, `szene`, `steuer` (optional `tipp`, `klick`, `griff`, `ziehen`). GitHub Pages aus `main`.

## Stand
12.12.2026: Neubau online. Geprüft bei 1180×820, 820×1180, 390×844, alle Prüfkarten, Ziehen, Pfade, Regler. Offen: Prüfung auf echtem iPad/iPhone; Quellen in `RECHERCHE.md` nur aus Suchergebnissen. Später: alle Lernmodelle gebündelt auf einer eigenen Seite (siehe Notiz beim Nutzer).
