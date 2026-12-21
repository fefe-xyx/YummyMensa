# YummyMensa

**Gruppe 10:** Felix Saß, Mahmoud Sheiko, Karim Krichen, Ahmed Merchaoui

## Projektbeschreibung

YummyMensa ist eine Webanwendung, die Studierenden und
Mitarbeitenden dabei hilft, passende Gerichte in den Mensen
der Leibniz Universität Hannover zu finden.

Der Fokus liegt insbesondere auf Personen mit bestimmten
Ernährungsweisen, Allergien und Unverträglichkeiten.
Durch personalisierte Filter, übersichtliche Gerichtsinformationen
und eine Favoritenfunktion soll die Auswahl erleichtert werden.

Das Projekt entsteht im Rahmen des Moduls Grundlagen der
Mensch-Computer-Interaktion (GMCI) im Wintersemester 2026/27.

## Starten

Keine Installation nötig:

1. Repository herunterladen („Code → Download ZIP“) und entpacken
   oder klonen: `git clone <Link zu diesem Repository>`
2. Die Datei `index.html` im Browser öffnen (Doppelklick).

Optional mit lokalem Server: im Projektordner `python3 -m http.server`
ausführen und `http://localhost:8000` öffnen.

Profil und Favoriten werden im Browser gespeichert (localStorage).
Zum Zurücksetzen die Browserdaten der Seite löschen.

## Bedienung

Beim ersten Besuch wird in drei Schritten ein Profil angelegt
(Ernährung, Allergene, Status). Danach zeigt der Speiseplan nur
Gerichte, die zum Profil passen.

Oben kann über ein Dropdown-Menü die gewünschte Mensa ausgewählt
und mit ‹ › der Tag gewechselt werden. Standardmäßig ist der
aktuelle Tag ausgewählt. Über die Tabs gelangt man zu Speiseplan,
Dish Match und Favoriten.

Mit „Alle Gerichte anzeigen“ werden auch unpassende Gerichte
eingeblendet (grau, mit Warnung). Die Gerichte lassen sich nach
Beliebtheit, Preis oder Kalorien sortieren. Ein Klick auf ein
Gericht öffnet die Detailansicht. Über „♡ Merken“ wird ein Gericht
als Favorit gespeichert.

In Dish Match werden die passenden Gerichte nacheinander angezeigt:
✕ überspringt ein Gericht, ♥ speichert es (auch mit den Pfeiltasten
← und →). Über „✎ Profil ändern“ kann das Profil jederzeit
angepasst werden.

## Funktionen

**Umgesetzt:**

- Persönliches Ernährungsprofil (Onboarding in 3 Schritten)
- Filterung nach Ernährungsweisen und Allergenen
- Sortierung nach Preis, Kalorien und Beliebtheit
- Auswahl von Mensa und Tag
- Detailansicht der Gerichte
- Dish Match
- Favoritenverwaltung mit nächstem Termin
- Futti als unterstützendes Maskottchen

**Noch nicht umgesetzt** (in der App mit „TO BE IMPLEMENTED“ markiert):

- Anbindung an die Studi-Futter-API (zurzeit Beispieldaten)
- Erinnerung, wenn ein Favorit heute angeboten wird
- Gerichte selbst bewerten
- Futti ausblenden
- QR-Code an der Mensa

## Projektstruktur

| Datei | Inhalt |
|---|---|
| `index.html` | Startseite |
| `onboarding.html` | Profil einrichten / ändern |
| `speiseplan.html` | Speiseplan mit Filter und Sortierung |
| `gericht.html` | Detailansicht eines Gerichts |
| `dishmatch.html` | Dish Match |
| `favoriten.html` | Favoriten |
| `css/style.css` | Gestaltung |
| `js/data.js` | Beispieldaten (Mensen, Gerichte, Speiseplan) |
| `js/store.js` | Speichern von Profil und Favoriten |
| `js/common.js` | Kopfzeile, Filterlogik, Futti |

## Technologien

- HTML
- CSS
- JavaScript (ohne Frameworks)

## Entwicklungsstand

Das Projekt befindet sich aktuell in der ersten Phase
des Software-Prototypings (Woche 4). Alle Seiten und die
Navigation sind vorhanden; noch nicht alle geplanten
Funktionen sind vollständig implementiert.
