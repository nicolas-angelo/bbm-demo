# input

2026-12-14, golden pair via CLI. Migrated to Base UI.

## Changed

`components/ui/input.tsx`. Replaced the input wrapper with the Base UI Input primitive while retaining the Vega styling. The leftover scan found no Radix imports.

## Left alone

The sidebar input export stays available. The dashboard does not currently render an input directly.

## Behavior changes



## Verify by hand

When using SidebarInput in a form, tab into it and check text entry, focus, invalid, and disabled states.
