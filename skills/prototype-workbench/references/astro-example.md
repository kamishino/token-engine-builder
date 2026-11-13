# Astro Example (Optional)

Load this only when the consumer project actually uses Astro. This is an optional worked adaptation, not the default stack and not a claim that any particular Astro project exists in the current repository. Do not install Astro to follow this example, and preserve the actual consumer's SSR/islands conventions whenever discovered.

## What it shows

In a consumer Astro app, the workbench specimen preview and the Applied Prototype both import the same real `.astro` components and the same emitted token CSS:

```astro
---
// Both routes import the same real modules — no duplicate component copy.
import InvoiceForm from '../../components/InvoiceForm.astro';
import InvoiceList from '../../components/InvoiceList.astro';
---
<InvoiceForm />
<InvoiceList />
```

One registry module feeds both the definition/docs catalog and the routes: each registry entry links a definition to its real specimen route and Applied Prototype route, using the same definition/specimen fields as the native adapter contract (see workbench-and-prototype.md). Import ownership follows isolation-and-tokens.md: the Astro workbench shell imports its own shell assets; specimen and prototype routes import real component CSS and emitted project tokens only.

## Finite routes with getStaticPaths

For a finite set of state/variant/theme combinations, pre-render one route per supported combination with documented static `getStaticPaths()`, passing the chosen IDs as props. Do not assume query strings change props on a statically rendered Astro page — the declared selection must be encoded in the generated routes themselves.

## Status

This example is documented from Astro's primary sources and is not runtime-verified in this repository: no existing authorized Astro consumer was exercised for it. If a suitable authorized Astro runtime becomes available, it may be exercised without installing anything; otherwise report both branches as documented-only. See:

- Astro, [Components](https://docs.astro.build/en/guides/components/)
- Astro, [Routing](https://docs.astro.build/en/guides/routing/)
- Astro, [`getStaticPaths()`](https://docs.astro.build/en/reference/directives-reference/#getstaticpaths)
