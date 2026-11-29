# Foundations

FamilyHub separates three appearance axes:

- **Preset:** a versioned token family such as `current` or `morgenruhe`.
- **Scheme:** `light`, `dark`, or the reduced-stimulation `night` mode.
- **Presentation:** `standard` or touch-oriented `wall` display.

Semantic colors, typography, radii, motion, shadows, and touch targets live in `src/theme/`. Feature components consume theme values rather than literal design values.

## Radius scale

FamilyHub uses a compact semantic radius scale: `xs 6`, `sm 10`, `md 14`, `lg 18`, `xl 22`, and `pill 999` pixels. The MUI shape base equals `xs`, so numeric `sx` radii remain predictable multipliers instead of producing oversized capsules.

- controls use `sm`
- cards use `lg`
- dialogs and prominent hero surfaces use at most `xl`
- `pill` is reserved for chips, avatars, color dots, and deliberate circular controls
