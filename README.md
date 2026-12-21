# YummyMensa

**Gruppe 10 - "YummyMensa":** Felix Saß, Mahmoud Sheiko, Karim Krichen, Ahmed Merchaoui

## Projektbeschreibung

YummyMensa ist eine Webanwendung, die Studierenden und
Mitarbeitern dabei hilft, die passenden Gerichte in den Mensen
der Leibniz-Universität Hannover zu finden.

Der Fokus liegt insbesondere auf Personen mit bestimmten
Ernährungsweisen, Allergien und Unverträglichkeiten.
Durch personalisierte Filter, übersichtliche Gerichtsinformationen
und eine Favoritenfunktion soll die Auswahl erleichtert werden.

## Starten

Keine Installation nötig:

1. Repository herunterladen („Code → Download ZIP“) und entpacken
   oder klonen: `git clone <Link zu diesem Repository>`
2. Die Datei `profile.html` im Browser öffnen (Doppelklick).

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

- Projektstruktur
- Persönliches Ernährungsprofil (Onboarding in 3 Schritten)
- Filterung nach Ernährungsweisen und Allergenen

**Noch nicht umgesetzt** (in der App mit „TO BE IMPLEMENTED“ markiert):

- Anbindung an die Studi-Futter-API (zurzeit Beispieldaten)
- Erinnerung, wenn ein Favorit heute angeboten wird
- Gerichte selbst bewerten
- Futti ausblenden
- QR-Code an der Mensa
- Sortierung nach Preis, Kalorien und Beliebtheit
- Auswahl von Mensa und Tag
- Detailansicht der Gerichte
- Dish Match
- Favoritenverwaltung mit nächstem Termin
- Futti als unterstützendes Maskottchen


## Projektstruktur

| Datei / Ordner | Inhalt |
|---|---|
| `assets/` | Bilder und weitere Medien |
| `index.html` | Startseite |
| `profile.html` | Profil einrichten und ändern |
| `menu.html` | Speiseplan mit Filter und Sortierung |
| `dish-match.html` | Dish Match |
| `favorites.html` | Favoritenübersicht |
| `css/style.css` | Allgemeine Gestaltung der Website |
| `css/profile.css` | Gestaltung der Profileinrichtung |
| `js/app.js` | Allgemeine Anwendungslogik |
| `js/data.js` | Beispieldaten (Mensen, Gerichte, Speiseplan) |
| `js/favorites.js` | Verwaltung der Favoriten |
| `js/menu.js` | Anzeige, Filterung und Sortierung der Gerichte |
| `js/profile.js` | Profileinrichtung und Speicherung |
| `js/store.js` | Zentrale Speicherung von Daten |
| `README.md` | Projektbeschreibung und Startanleitung |

## Technologien
- HTML
- CSS
- JavaScript (ohne Frameworks)

## Entwicklungsstand

Das Projekt befindet sich aktuell in der ersten Phase
des Software-Prototypings (Woche 4). noch nicht alle geplanten
Funktionen sind vollständig implementiert.
