# progress

2026-12-14, golden pair via CLI. Migrated to Base UI.

## Changed

`components/ui/progress.tsx`. Migrated to the Base UI progress root, track, and indicator. The generated root forwards the numeric `value`, matching the existing accessibility fix. The leftover scan found no Radix imports.

## Left alone

Course progress still uses the same lesson counts and accessible labels.

## Behavior changes



## Verify by hand

Open My Courses and check that each bar’s fill and accessible value match the shown percentage.
