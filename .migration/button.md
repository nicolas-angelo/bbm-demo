# button

2026-12-14, golden pair via CLI. Migrated to Base UI.

## Changed

`components/ui/button.tsx`. Swapped in the Base UI Button primitive and retained the Vega recipes. Updated the app theme menu trigger to pass a Button through its render prop. The leftover scan found no Radix imports.

## Left alone

Consumer links that only use buttonVariants remain native links.

## Behavior changes



## Verify by hand

Focus the theme button and sidebar trigger with the keyboard. Activate both with Space and Enter.
