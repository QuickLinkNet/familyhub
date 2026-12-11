# 04 · Motion-Spezifikation

**Charakter:** Wie Papier und Tinte. Bewegung ist ruhig, kurz und weich. Nichts federt, nichts blinkt. Sie dient der Orientierung, nicht der Show.

## Tokens

| Token | Wert | Einsatz |
|---|---|---|
| `instant` | 80 ms | Press-Feedback |
| `fast` | 140 ms | Hover, Farbwechsel, Check |
| `normal` | 220 ms | Karten/Listen ein-/ausblenden, Menüs |
| `slow` | 360 ms | Dialoge, Sheets, Seitenwechsel |
| `draw` | 900 ms | Doodles zeichnen sich nach |
| `ambient` | 24–30 s | Waschflächen-Drift |
| `standard` | `cubic-bezier(.2,0,0,1)` | Standard |
| `enter` | `cubic-bezier(.05,.7,.1,1)` | Hereinkommen |
| `exit` | `cubic-bezier(.3,0,.8,.15)` | Hinausgehen |

## Choreografie

| Moment | Bewegung | Dauer / Easing |
|---|---|---|
| **App-Start / Seitenwechsel** | Karten blenden ein: `opacity 0→1`, `translateY(8px→0)`, gestaffelt 30 ms pro Karte, max. 8 Karten | 220 ms `enter` |
| **Begrüßung** | Unterstrich unter dem Namen zeichnet sich nach (`stroke-dashoffset`), 200 ms Verzögerung; **nur 1× pro Sitzung** (`sessionStorage 'fh:greeted'`) | 900 ms `standard` |
| **Countdown-Kringel** | zeichnet sich, wenn der Termin auf ≤ 30 min rückt; danach statisch. Bei ≤ 5 min wechselt die Karte zu „Jetzt“ (Text-Crossfade) | 900 ms / 140 ms |
| **Live-Punkt** („Als Nächstes“) | sanfter Halo-Puls (box-shadow-Ring). Ausnahme der transform-Regel: nur dieser eine Punkt, 9 px | 2,4 s, unendlich |
| **Jetzt-Linie** | springt nicht, gleitet bei jedem Minuten-Tick (`left` über `transform: translateX`) | 220 ms |
| **Aufgabe abhaken** | Check füllt sich (scale 0.8→1 + Farbe), Haken zeichnet sich, Titel streicht durch (Linie von links), danach sortiert sich die Zeile ans Ende (FLIP, 220 ms). Sterne-Chip „+5 ★“ steigt 12 px und blendet aus | 140 + 220 ms |
| **Ring-Fortschritt** | Wertänderung animiert (`@property --p` mit Übergang) | 360 ms `standard` |
| **Hover (Desktop)** | Karten: `translateY(-2px)` + leicht stärkerer Schatten (über Pseudo-Element-Opacity, nicht `box-shadow` animieren); Buttons: Aufhellung | 140 ms |
| **Press** | `scale(.97)` | 80 ms |
| **Dialog** | Scrim fade; Panel `scale(.98→1)` + fade. Mobile Sheet: `translateY(100%→0)` | 360 ms `enter`, Schließen 220 ms `exit` |
| **Toast** | von unten 16 px + fade; bleibt 5 s, bei Hover/Fokus pausiert | 220 ms |
| **Tab-/Segment-Wechsel** | aktive Pille gleitet (`transform`) | 220 ms |
| **Wand: rotierender Platz** | Crossfade 400 ms alle 20 s; pausiert bei Interaktion für 60 s | 400 ms |
| **Wand: Nacht ↔ Tag** | Farbschema-Übergang über ein Overlay (`opacity`) | 1200 ms |
| **Ambient** | Waschflächen driften 2–3 % (`translate3d` + `scale 1.04`), nur `perf=full` | 24/30 s alternate |
| **Laden** | Skeleton-Shimmer 1,6 s linear; Inhalte ersetzen Skeleton per 140-ms-Fade (kein Layout-Sprung: Skeleton hat Zielhöhe) | – |

## Reduced Motion (`prefers-reduced-motion: reduce`)

- **Alles** Dekorative aus: Ambient, Staffelung, Doodle-Zeichnen (Doodles sind sofort vollständig sichtbar), Live-Puls (statischer Halo), Shimmer, Hover-Lift, Sterne-Flug, FLIP-Umsortierung.
- Bleiben dürfen nur reine Opacity-Wechsel ≤ 140 ms (Dialoge, Toasts).
- Wand: kein Auto-Rotieren, der Wechsel erfolgt nur manuell.
- `MuiCssBaseline`-Regel aus dem Bestand bleibt erhalten. Zusätzlich gilt die `.fh-*`-Regel aus `tokens/atelier.css`.
- Zusätzlich gibt es in den Einstellungen „Ansicht & Ruhezeiten“ den Schalter „Bewegung reduzieren“ (`data-familyhub-motion='reduced'`). Er wirkt identisch und unabhängig von der OS-Einstellung.

## Verboten

Federn/Bounce, Parallax beim Scrollen, Konfetti, endlos blinkende Badges, Auto-Play-Karussells außerhalb der Wand, Animation von `backdrop-filter`.
