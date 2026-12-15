# separator

2026-12-14, golden pair via CLI. Migrated to Base UI.

## Changed

`components/ui/separator.tsx`. Migrated the separator primitive with matching orientation classes and default orientation. The leftover scan found no Radix imports.

## Left alone

The desktop header and sidebar retain their existing visual separators.

## Behavior changes



## Verify by hand

Verify the header separator is vertical and that dropdown separators span the popup horizontally.
