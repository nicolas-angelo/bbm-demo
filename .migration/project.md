# Project

2026-12-14, golden pair via CLI. Eleven shadcn wrappers migrated to Base UI.

## Changed

`components.json` now targets `base-vega`. `package.json` and `bun.lock` replace Radix with `@base-ui/react`. `components/app-sidebar.tsx`, `components/theme-menu.tsx`, and `components/workspace-header.tsx` use Base UI render composition. The app-wide sweep found zero remaining Radix wrappers and no direct Radix dependencies.

## Left alone

`components/ui/card.tsx` and `components/ui/skeleton.tsx` match the Base Vega files and needed no changes. The customized `hooks/use-mobile.ts` was retained.

## Behavior changes

Theme picks expressly close their menu to retain the original behavior. Sidebar tooltips use Base UI’s popup semantics and retain accessible labels on the navigation controls.

## Verify by hand

Run `bun run lint`, `bun --bun tsc --noEmit`, and `bun run build`. In a browser, collapse the desktop sidebar and verify navigation, then open the mobile drawer and select a route.

All lint, TypeScript, and production build checks passed before Clerk integration.
