# Präsentationsabnahme

Diese Checkliste prüft den öffentlichen Auftritt von FamilyHub ohne echte Familiendaten oder installationsspezifische Werte.

## GitHub-Startseite

- [ ] Logo, Produktname und Kurzbeschreibung sind auf Anhieb verständlich.
- [ ] Dashboard, Kalender, Wandmodus und Hilfe wirken wie ein zusammengehöriges Produkt.
- [ ] Alle sichtbaren Personen, Termine, Orte und Werte sind eindeutig fiktiv.
- [ ] Funktionsübersicht, Voraussetzungen und Installation sind ohne Vorwissen nachvollziehbar.
- [ ] Links zu Installation, Architektur, API, Features, Changelog und Sicherheit funktionieren.
- [ ] Projektstatus und aktuelle Versionsnummer stimmen mit dem letzten Tag überein.

## Produktwirkung

- [ ] Das Dashboard vermittelt den Nutzen innerhalb weniger Sekunden.
- [ ] Der Kalender zeigt echte Alltagstauglichkeit und gute Informationsdichte.
- [ ] Der Wandmodus wirkt auf einem großen Display ruhig und touchfreundlich.
- [ ] Desktop- und Mobilansicht erscheinen vollständig responsiv.
- [ ] Die integrierte Hilfe macht auch anspruchsvolle Einrichtungsschritte verständlich.

## Datenschutz

- [ ] Kein Screenshot enthält reale Namen, Domains, E-Mail-Adressen oder Zugangsdaten.
- [ ] Das Repository enthält keine `.env`-Datei, Laufzeitdaten, Datenbank oder Schlüssel.
- [ ] Beispieladressen verwenden ausschließlich neutrale Beispielwerte wie `example.org`.
- [ ] Sicherheitsmeldungen werden auf den privaten Weg aus `SECURITY.md` verwiesen.

## Installation

- [ ] `npm ci` und `npm run build` funktionieren in einem frischen Checkout.
- [ ] `deploy/` enthält Frontend, API und die geschützte Storage-Struktur.
- [ ] `/setup` erklärt Servervoraussetzungen und führt verständlich durch die Ersteinrichtung.
- [ ] Update-, Backup- und Restore-Weg sind dokumentiert.

## Noch notwendige Eigentümerentscheidung

- [ ] Lizenzmodell festlegen und eine passende `LICENSE`-Datei ergänzen. Bis dahin ist FamilyHub öffentlich einsehbar, aber nicht als Open Source lizenziert.
