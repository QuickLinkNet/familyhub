# Components

Prefer MUI defaults, variants, and central overrides. Add FamilyHub components only for repeated product behavior.

Atomic Design boundaries:

- Atoms: small branded controls and identity elements.
- Molecules: repeated rows, chips, banners, and empty states.
- Organisms: timelines, boards, lists, navigation, and setup flows.
- Templates: responsive page structure without feature data.

A screen specification must identify reused components before proposing new ones.

## Surface geometry

Standard cards and panels use the semantic `lg` radius. Dialogs and isolated hero surfaces may use `xl`. Feature components must not use large numeric MUI radius multipliers; they consume `theme.familyHub.radius` whenever a surface needs a deliberate hierarchy. Fully round shapes remain limited to identity, status, and compact controls.
