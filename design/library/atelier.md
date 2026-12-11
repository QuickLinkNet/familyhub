# Atelier – FamilyHub Design Foundation

> The binding design source (Single Point of Truth) is [`design/atelier/`](../atelier/). If this summary and the SPOT differ, the SPOT wins.

Atelier is the public, sanitized design foundation for FamilyHub. It defines a calm paper-and-glass surface, sage/clay/Butter semantics, local typography, and three schemes: light, dark, and night.

The executable tokens live in `src/theme/presets/atelier.ts`, `src/theme/atelier/`, and `src/styles/atelier.css`. The preset is additive: Classic and Morgenruhe remain available as rollback options.

## Rules for implementation

- Feature components consume semantic MUI theme values or `--fh-*` variables.
- Mockup content is illustrative only; production components render data from existing hooks.
- No private names, domains, accounts, or family data belong in public design artifacts.
- New screens are added under `design/screens/<screen>/versions/<version>/` and require explicit visual acceptance before status changes to `verified`.
- The application shell uses the full available width after the navigation rail. Outer gutters are fluid (`24–48px` on larger screens) instead of a fixed content maximum; wall mode follows the same full-bleed rule.
