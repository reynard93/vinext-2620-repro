# vinext #2620 reproduction — cyclic client chunks crash hydration

Minimal reproduction for [cloudflare/vinext#2620](https://github.com/cloudflare/vinext/issues/2620) /
[PR #2621](https://github.com/cloudflare/vinext/pull/2621), delta-minimized from the affected production app.

## What it shows

`vinext build` (App Router, Cloudflare target) with **`vite@8.0.10`** (bundles `rolldown@1.0.0-rc.17`)
splits vinext's client runtime into an `index` (entry) chunk and a `navigation` chunk that **import each
other**. The entry chunk's body evaluates first and runs vinext's bootstrap at module-eval time; hoisted
function declarations from the `navigation` chunk are callable, but its `var X = class` bindings are still
`undefined` — so hydration dies on every route with, depending on build, one of:

```
TypeError: RestorableClientStateController is not a constructor
TypeError: AppBrowserMpaNavigationScheduler is not a constructor
TypeError: ReadonlyURLSearchParams is not a constructor
```

`vinext dev` is unaffected (native ESM evaluation order).

## Repro

```bash
npm install
npm run build     # 0 errors
npm run check     # prints: CYCLE: navigation-*.js <-> index-*.js
npm start         # then open http://localhost:3000 with the browser console open
```

The page renders (SSR HTML) but never hydrates; the console shows `… is not a constructor`.
`npm run check` (`check-cycle.mjs`) statically verifies the mutual chunk imports without a browser.

## Version boundary (bisected)

| vite | bundled rolldown | result |
| --- | --- | --- |
| 8.0.10 | 1.0.0-rc.17 | **cycle → crash** |
| 8.0.11 | 1.0.0-rc.18 | no cycle, no `navigation` chunk extraction |
| 8.0.13 / 8.0.14 / 8.1.0 / 8.1.5 | rc.18+ | no cycle |

Not the lever (all still cycle on vite 8.0.10): `@vitejs/plugin-rsc` 0.5.26 / 0.5.27 / 0.5.28,
`@cloudflare/vite-plugin` 1.34.0 / 1.45.1.

So the trigger is the chunking behavior of `rolldown@1.0.0-rc.17`, fixed in `rc.18`. Apps whose lockfile
pins `vite@<=8.0.10` (like the one this was minimized from) keep hitting it on current vinext betas;
fresh installs resolve `vite@>=8.0.11` and cannot reproduce — which is why a reconstructed graph
shows no back-edge.

`package.json` here pins everything exactly so the repro stays deterministic.

## Graph ingredients that matter

Delta-minimization kept the cycle only with all of:

- two `"use client"` **pages** (`app/page.tsx`, `app/news/page.tsx`) sharing client components
  (`components/Navigation.tsx` with `usePathname`, `components/Footer.tsx` with `next/link`),
- a `next/dynamic` section loaded from the home page (`components/sections/Pets.tsx`),
- the Cloudflare plugin (`cloudflare({ viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] } })`).

A flat app (server pages + client widgets, no client pages / no `next/dynamic`) colocates the whole
runtime into the entry chunk and never cycles, even on vite 8.0.10.

`build.minify` is disabled in `vite.config.ts` only so the error shows real class names; the crash
reproduces identically with minification on (as `he`/`I`/`M is not a constructor`).
