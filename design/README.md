# FamilyHub Design Library

> **Atelier redesign – Single Point of Truth:** [`design/atelier/`](atelier/) (owner-approved, status `approved`). Entry point: `design/atelier/ansicht.html`. Only the design owner changes this folder (commits `docs(design): …` on `master`, logged in `design/atelier/CHANGELOG.md`). Implementations read it, never edit it. Its reference images are renders of static mockups with demo data and are public-safe.

This directory contains sanitized, public-safe design foundations and versioned screen specifications. Private drafts and screenshots of real installations never belong here. The only images allowed are renders of static mockups with demo data, such as the Atelier reference images in `design/atelier/reference/` (WebP, quality 92).

## Screen lifecycle

`draft → review → approved → implemented → verified`

- Design work starts in the private sibling workspace `familyhub-private/design/work/`.
- A sanitized version may enter this repository with status `review`.
- Only the project owner may set `approved` and `approvedByUser: true`.
- Implementation requires an approved version.
- Automated checks may advance it to `implemented`.
- Explicit visual acceptance advances it to `verified`.

## Screen layout

Each screen lives in `design/screens/<screen>/` with a `manifest.json` and immutable versions under `versions/<semver>/`. A version contains `brief.md`, `design-spec.md`, `acceptance.md`, and optional public-safe assets.

`design/registry.json` is the public index. Theme foundations are documented under `design/library/`; executable tokens remain in `src/theme/`.
