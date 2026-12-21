# Rücksitz-Quiz · Design-Spezifikation v0.49.0

## Leitidee

Das Spiel fühlt sich wie eine kleine, liebevoll gestaltete Familienkarte an: salbeigrüne Atelier-Flächen, warme Butter-Notizen, Instrument-Serif für große Momente und klare Nunito-Sans-Touchziele für den Ablauf.

## Screens

| Zustand | Asset | Zweck |
| --- | --- | --- |
| Setup Desktop | `design/atelier/reference/95-ruecksitz-quiz-setup-desktop.webp` | Spiel erklären, Personen und Schwierigkeit wählen, Runden setzen |
| Frage Desktop | `design/atelier/reference/96-ruecksitz-quiz-question-desktop.webp` | aktive Frage mit Timer, vier Antworten, Joker und Zwischenstand |
| Ergebnis Mobile | `design/atelier/reference/97-ruecksitz-quiz-summary-mobile.webp` | Rangliste nach der Partie und „Nochmal spielen“ |
| Frage Mobile | `design/atelier/reference/98-ruecksitz-quiz-question-mobile.webp` | einhändige, vertikale Antwortbedienung im Auto |

## Gestaltungsregeln

- Ein Bildschirm, ein klarer nächster Schritt.
- Antwortkarten mindestens 76 px hoch auf Desktop und mindestens 62 px auf Mobile.
- Keine privaten Familiennamen, Adressen oder Live-Daten in Design-Assets.
- Timer ist deutlich, aber nicht alarmistisch; erst unter zehn Sekunden wechselt er in den Fehlerfarbton.
- Der Joker bleibt sichtbar, verbraucht sich aber nach der Nutzung.
- In der Finalrunde steht der doppelte Punktewert als eigene Butter-Pille neben der Kategorie.
- Die komplette Seitenleiste bleibt auf Desktop sichtbar; Mobile zeigt ausschließlich den Spielinhalt.

## Quelle

Die statische Referenzquelle liegt unter `design/atelier/mockups-source/games.html`. Die Ansichten werden über `?screen=setup`, `?screen=question` und `?screen=summary` sowie `&viewport=mobile` gewählt.
