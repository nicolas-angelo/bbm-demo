# sidebar

2026-12-14, golden pair via CLI. Migrated to Base UI.

## Changed

`components/ui/sidebar.tsx`. Migrated the shadcn Vega sidebar’s composition helpers. Updated `components/app-sidebar.tsx` to render native Next.js navigation links and Base UI triggers. The leftover scan found no Radix imports.

## Left alone

Kept the custom keyboard-safe mobile breakpoint hook and existing inset icon rail behavior.

## Behavior changes



## Verify by hand

Collapse the sidebar, verify the icon rail and hover tooltip, select Browse Courses from the Courses icon, and check the mobile drawer.
