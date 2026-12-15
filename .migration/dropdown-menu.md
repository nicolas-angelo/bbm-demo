# dropdown-menu

2026-12-14, golden pair via CLI. Migrated to Base UI.

## Changed

`components/ui/dropdown-menu.tsx`. Migrated menu primitives and portaled positioners. Updated `components/app-sidebar.tsx` and `components/theme-menu.tsx` to use Base UI render props. The leftover scan found no Radix imports.

## Left alone

Sidebar course destinations and theme choices are unchanged.

## Behavior changes

Base UI radio items default to leaving the menu open. The theme menu explicitly closes after selection to preserve its previous behavior.

## Verify by hand

Open Courses from the icon rail with Enter. Navigate with the arrow keys, select a course, then use Escape to close a reopened menu. Choose a theme and check that the popup closes.
