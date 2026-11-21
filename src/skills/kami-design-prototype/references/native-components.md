# Native components

Read when authoring a reusable project component.

The reached authoring recipe for reusable project components: TypeScript for the contract and behavior, native HTML templates for markup, CSS for appearance. Catalog specimens and Preview pages import the same module, so a change lands once. No UI framework, custom templating DSL, Shadow DOM boundary or mandatory Atomic folder taxonomy is involved.

## Where things live

```text
src/project/
  index.ts                 consumer entry: mountCatalog + renderPreview or website
  env.d.ts                 raw-template and virtual plan boundaries
  styles.css               ordered component/page CSS aggregate
  components/<name>/       one reusable component: <name>.ts, <name>.html, <name>.css
  pages/<name>/            page compositions and their templates
```

- `src/components/`, `src/ui/` and `src/styles/` belong to the workbench shell; keep controllers there and import them, never edit them to restyle a project.
- Only `src/assets/` is published input. Never put plans, tokens, source or private notes there.
- The component's `.html` and `.css` exist only when it has markup or styling of its own; do not ship empty files.

## The component contract

A component module exports a factory that takes the owning `Document` and returns `{ element, destroy }`:

```ts
import { createUiButton } from '../../../ui/dom.js';
import templateHtml from './notice.html?raw';

export interface NoticeOptions {
  readonly tone?: 'info' | 'warning';
  readonly message: string;
}

export interface NoticeView {
  element: HTMLElement;
  destroy(): void;
}

export function createNotice(doc: Document, options: NoticeOptions): NoticeView {
  const node = template(doc).content.cloneNode(true).firstElementChild;
  if (!(node instanceof HTMLElement)) throw new Error('notice template has no element');
  const controller = new AbortController();
  node.dataset.tone = options.tone ?? 'info';
  node.querySelector<HTMLElement>('[data-part="message"]')!.textContent = options.message;
  return {
    element: node,
    destroy() {
      controller.abort();
      node.remove();
    },
  };
}
```

- Inputs and results are explicit: type the options object and the returned view; a caller should not need to read the body to know what it gets. Prefer a typed options object over a long positional list.
- Events: bind with `AbortController.signal` so `destroy()` releases every listener at once, and remove nodes you own. A page or catalog mount that composes components must destroy its children.
- One module owns one responsibility. Split a page into components when a section is reused or when the file stops being readable; do not mirror Atomic levels as folders.
- Reach for the shared `src/ui` factories (`createUiButton`, `createUiField`) for generic controls instead of re-implementing native widget behavior.

## Templates and dynamic content

- Keep authored markup in a trusted local `.html` template: an inert `<template>` with stable hooks. Import it with `?raw` and parse it once per `Document`:

  ```ts
  const cache = new WeakMap<Document, HTMLTemplateElement>();
  function template(doc: Document): HTMLTemplateElement {
    const cached = cache.get(doc);
    if (cached) return cached;
    const host = doc.createElement('div');
    host.innerHTML = templateHtml;
    const found = host.querySelector<HTMLTemplateElement>('template#notice');
    if (!found) throw new Error('notice component is missing template #notice');
    cache.set(doc, found);
    return found;
  }
  ```

- Clone per instance; never move the template's own children into a live page.
- Bind caller data as text (`textContent`) or attributes, never by interpolating strings into `innerHTML`. Use `replaceWith` to fill a placeholder with a composed element when the final DOM must keep its direct-child structure (spacing evidence and layout rules depend on that order).
- Keep a small state change small: update the field or label that changed instead of rebuilding the subtree, and keep shell-owned roots intact.
- Browser sources are type-checked with the workspace `src/tsconfig.json`; `virtual:workbench-site-plan` arrives as `unknown` because the build-time parser owns its schema. Narrow it through the runtime binder rather than re-declaring the schema.

## Styling

- Component CSS lives beside the component and is scoped to the consumer surface: `.sandbox .notice { … }`. Import it from `src/project/styles.css`, which `src/styles/main.css` imports last, so component rules keep a predictable cascade without leaking into tool chrome.
- Choose appearance through DTCG roles (`var(--sandbox-semantic-*)`, component tokens) rather than literals; the authored token JSON under `src/tokens/` is the only value authority.
- On a dark or inverse region, rebind the inherited `--kami-ui-*` surface roles in project CSS so shared atoms resolve the region's semantics. A declared token proves nothing until a computed style reads it.
