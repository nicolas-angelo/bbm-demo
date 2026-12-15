# tooltip

2026-12-14, golden pair via CLI. Migrated to Base UI.

## Changed

`components/ui/tooltip.tsx`. Migrated tooltip primitives and composed the shadcn sidebar button with the Base UI render prop. The leftover scan found no Radix imports.

## Left alone

The tooltip delay remains zero and icon-only navigation controls retain their accessible names.

## Behavior changes

The Base UI 1.9 popup has different tooltip semantics from Radix. The rail still exposes the same accessible navigation names and visible hover labels.

## Verify by hand

Hover over Dashboard in the collapsed rail. Check that the label is visible and that the icon remains an accessible link when the tooltip is closed.
