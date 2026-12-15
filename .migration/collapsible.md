# collapsible

2026-12-14, golden pair via CLI. Migrated to Base UI.

## Changed

`components/ui/collapsible.tsx`. Migrated the Collapsible root, trigger, and panel. Updated `components/app-sidebar.tsx` to compose the trigger and sidebar list item through render props and use `data-panel-open` for the chevron. The leftover scan found no Radix imports.

## Left alone

The controlled state still preserves the submenu expansion across switching between the rail and wide sidebar.

## Behavior changes



## Verify by hand

Expand and close Courses using the keyboard. Check the chevron and submenu visibility, then collapse and expand the rail.
