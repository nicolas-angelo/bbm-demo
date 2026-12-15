# badge

2026-12-14, golden pair via CLI. Migrated to Base UI.

## Changed

`components/ui/badge.tsx`. Migrated the badge to Base UI render composition while retaining the Vega badge variants. The leftover scan found no Radix imports.

## Left alone

Existing badge consumers still render the default span and needed no changes.

## Behavior changes



## Verify by hand

Open the dashboard and course catalog. Check that badge sizing, colors, and labels match the selected variant.
