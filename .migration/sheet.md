# sheet

2026-12-14, golden pair via CLI. Migrated to Base UI.

## Changed

`components/ui/sheet.tsx`. Migrated the sheet to Base UI Dialog primitives, including the focus-managed popup and close trigger. The leftover scan found no Radix imports.

## Left alone

The same sidebar provider owns mobile open state and route navigation still closes the drawer.

## Behavior changes



## Verify by hand

On a mobile viewport, open the sidebar, dismiss it with Escape, and reopen it. Choose a route and confirm the sheet closes.
