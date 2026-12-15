# breadcrumb

2026-12-14, golden pair via CLI. Migrated to Base UI.

## Changed

`components/ui/breadcrumb.tsx`. Migrated link composition to Base UI render props and adapted `components/workspace-header.tsx` to render a Next.js link. The leftover scan found no Radix imports.

## Left alone

Breadcrumb labels and route destinations are unchanged.

## Behavior changes



## Verify by hand

Open Browse Courses and select the Courses breadcrumb. Check that the target route opens and the current page is marked.
