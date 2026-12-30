# Abnahme der Android-App

Für ein Handy, das man jeden Tag benutzt, und eine zweite Person, die anruft. Dauert etwa 20 Minuten und eine Nacht.

## Vorbereiten

- [ ] Auf dem Gerät die Entwickleroptionen öffnen (Einstellungen, Telefoninfo, siebenmal auf „Build-Nummer“)
- [ ] „USB-Debugging“ einschalten, Kabel anstecken, auf dem Gerät „Zulassen“
- [ ] `npm run android:install` zeigt das Gerät und beim Browserfenster mindestens Fassung 111
- [ ] `npm run android:install -- --go` meldet „Success“
- [ ] Kabel ab, „USB-Debugging“ wieder aus

Eine Ruhezeit im Profil für den Test ausschalten, sonst bleibt es darin still. Ist FamilyHub noch als Web-App auf dem
Gerät, meldet sie Anrufe zusätzlich. Für den Test zählt nur, was „FamilyHub Probe“ macht.

## Durchgehen

| | Tun | Erwartet |
| --- | --- | --- |
| 1 | App öffnen, Meldungen erlauben, anmelden, „Angemeldet bleiben“ anlassen | FamilyHub ohne Adresszeile |
| 2 | „Anrufen“ öffnen, „Erlauben“ | Das Gerät fragt nach Mikrofon und Kamera für „FamilyHub Probe“, danach ist die Karte weg |
| 3 | Gerät sperren und hinlegen, anrufen lassen, annehmen | Nach höchstens zehn Sekunden klingelt es, das Anrufbild liegt über dem Sperrbildschirm, beide hören sich |
| 4 | Im Gespräch zum Startbildschirm, dann Bildschirm aus | Das Gespräch läuft weiter |
| 5 | Auflegen | Der Sperrbildschirm ist nach einigen Sekunden wieder da |
| 6 | Sperren, anrufen lassen, nicht rangehen | „Verpasster Anruf“ steht auf dem Sperrbildschirm |
| 7 | Eine andere App öffnen, anrufen lassen, „Annehmen“ | Die Meldung kommt von oben, ein Tipp genügt |
| 8 | Noch einmal, „Ablehnen“ | Drüben hört es auf zu klingeln |
| 9 | WLAN aus, mit Mobilfunk anrufen lassen | Klingelt, beide hören sich |
| 10 | Gerät neu starten, einmal entsperren, FamilyHub nicht öffnen, zwei Minuten warten, anrufen lassen | Klingelt |
| 11 | Über Nacht liegen lassen, morgens anrufen lassen | Klingelt sofort. Akkuverbrauch in den Einstellungen unter „Akku“ notieren |

Bestanden ist es, wenn alle elf Punkte stimmen und der Akku im Alltag nicht auffällt.

## Kindertablet

- [ ] Im Elternprofil anstecken und nur `npm run android:install` ausführen. Das verändert nichts
- [ ] Browserfenster mindestens Fassung 111, sonst zuerst das System des Tablets aktualisieren
- [ ] Erst nach Freigabe: `npm run android:install -- --go --children`
- [ ] Im Kinderprofil lässt sich die App öffnen, und die Punkte 3, 6 und 10 stimmen

## Zurück

`npm run android:install -- --remove` entfernt die App. In FamilyHub geht dabei nichts verloren.
