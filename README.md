# Lett's Sing - Der Frauenchor aus Lette

In diesem Projekt beschäftigen wir uns mit der Internetpräsenz des noch recht jungen Frauenchors von @mjung2605's Heimatdorf. Seit Ende 2024 arbeiten wir mit dem Vorstand zusammen, um deren Wünsche und Vorstellungen in die Wirklichkeit umzusetzen.

## Tech Stack
Frameworks: Nuxt (inkl. Vue), Vuetify
Sprachen: TypeScript, JavaScript
Datenbank: Supabase
Hosting: Vercel

## Design und Aufbau
Mit Inspiration von Webseiten befreundeter Chöre einigten wir uns auf eine Unterteilung in folgende Seiten: 
- Homepage: Der erste Eindruck des über 60-Köpfigen Chors. Hier finden sich unter anderem Neuigkeiten über kommende Konzerte, auf denen Lett's Sing auftreten wird.
- Über uns: Vorstellung des Vorstands und der Chorleitung.
- Archiv: Vergangene Konzerte werden automatisch ins Archiv verlegt und ggf. mit Bildern vom Konzert ausgeschmückt.
- Förderung: Aufruf zur Unterstützung des Chors. Diese Seite soll zukünftig noch um die Bereitstellung einer automatischen Förderungsurkunde erweitert werden.
- Kontakt: Ein eigenständiges Kontaktformular wurde von mir implementiert, und sendet formatierte E-Mails an die Choradresse.

``@mjung2605``: Das Design der Webseite gehörte u.a. zu meinen Aufgaben. Die Farben orientieren sich an dem extern erstellten Logo, welches oben links auf der Webseite zu finden ist. Feinschliffe (z.B. Schriftwahl) fanden in Absprache und auf Wunsch des Chorvorstands statt. Um die Korespondenz zu erleichtern und den Verantwortlichen ihre Ideen zu visualisieren, habe ich eine eigene /style-Page erstellt. Über State-Variablen gesteuert können hier schnell und unkompliziert verschiedene Kombinationen aus Farbe und Schrift ausprobiert werden. Dies vermied das ewige Hin und Her aus "Können wir das doch pink machen? Wie sieht es in petrol aus?", indem sich der Vorstand einen eigenen Überblick über ihre Designentscheidungen verschaffen konnte.

## Datenbank + CMS
``@Schmau``: Für die Persistenz wird die Postgres-Datenbank Supabase verwendet. Artikel werden auf der Startseite und im Archiv über API-Routen abgerufen. Das automatische Verschieben ins Archiv (bzw. "Löschen" von der Startseite) gechieht mit einer designierten Spalte "event_date" in der DB. Nach dem letzten Veranstaltungstag gilt das Event als abgelaufen und es findet sich nur noch im Archiv wieder.

Das Admin-Panel ist mit Supabase Auth (E-Mail und Passwort) geschützt. Die Schreib-API prüft das Zugriffstoken; zusätzlich beschränken Row Level Security (RLS)-Policies die Datenbank-Schreibrechte auf angemeldete Nutzer. Öffentliche Lesezugriffe bleiben möglich. Im Admin-Panel ist das Ändern, Löschen und Hinzufügen von Artikeln und Bildern durch angemeldete Nutzer möglich. Die Bilder werden in den Supabase Storage Buckets images und teasers gespeichert und ihre URLs in die Tabellenzeilen eingefügt.

Geplante Features für die Admin-Seite beinhalten das Anpassen der Inhalte und Bilder der "Über uns"-Seite.

## Struktur des Repos
Die Code-Struktur orientiert sich an einem typischen Nuxt-Projekt mit Ordnern wie:
- pages/: Alles in diesem Ordner befindliche rendert Nuxt automatisch als eigene Seite. Dies umfasst die oben beschriebenen Seiten sowie Impressum, Datenschutz und Admin.
- components/: Hier finden sich die Einzelteile der Seiten. Auch wenn das Projekt nicht allzu groß ist und nicht jede Komponente oft wiederverwendet wird, wurde trotzdem auf diese Strukturierung gesetzt, um eine übersichtliche Code-Struktur zu gewährleisten. Besonders ermöglicht diese Struktur übersichtliche und möglichst kurze pages/-Files.
- plugins/: Hier wird das komponentenbasierte Framework Vuetify ins Projekt eingebunden.
- public/: Öffentlich verfügbare Daten wie statische Bilder (z.B. jene im Banner auf der Homepage), die Aufzählung der Vorstandsmitglieder oder das Favicon werden hier abgelegt, um im Code verwendbar zu sein.
- server/api/: API-Routen, die mit den in Supabase hinterlegten Artikel-Daten über CRUD-Methoden interagieren. Möglich sind das Lesen aller Artikel sowie das Lesen, Erstellen, Bearbeiten oder Löschen eines bestimmten Artikels.

Die README.md dient der Vorstellung des Projekts, der Webseite und allem, was an Planung und Konzeption dahinter steckt. 

In den Issues werden noch zu erledigende Aufgaben organisiert. Diese gliedern sich in die Kategorien TODO (neue Features/Seiten), FIX (bugfix + kleinere Änderungen) und CLEANUP (Ordnung oder Restrukturierung des Codes).
