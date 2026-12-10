# Atelier – FamilyHub Design Foundation

Atelier is the public, sanitized design foundation for FamilyHub. It defines a calm paper-and-glass surface, sage/clay/Butter semantics, local typography, and three schemes: light, dark, and night.

The executable tokens live in `src/theme/presets/atelier.ts`, `src/theme/atelier/`, and `src/styles/atelier.css`. The preset is additive: Classic and Morgenruhe remain available as rollback options.

## Rules for implementation

- Feature components consume semantic MUI theme values or `--fh-*` variables.
- Mockup content is illustrative only; production components render data from existing hooks.
- No private names, domains, accounts, or family data belong in public design artifacts.
- New screens are added under `design/screens/<screen>/versions/<version>/` and require explicit visual acceptance before status changes to `verified`.
