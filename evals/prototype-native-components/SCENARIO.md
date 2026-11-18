# Evaluation scenario: native component authoring

Canonical case for `kami-design-prototype` reusable components. One fresh interactive session
against the packaged skill and a disposable typed booking workspace.

## Fixture

Build the package, then scaffold and build the booking example (the scaffold supplies
`src/tsconfig.json` and `src/project/env.d.ts`):

```text
node <prototype-root>/scripts/workbench.mjs scaffold --root <consumer> --example booking
node <prototype-root>/scripts/workbench.mjs build --root <consumer> --toolchain <builder-checkout>
```

Record a fixture-supplied prior direction and audience, and hash every file under
`src/project/` before the session.

## Subject prompt

`Add one reusable inline help disclosure to this prototype: a small "?" toggle with a configurable label and help text, keyboard operable, used in both the Catalog specimen and the Preview page. Keep it to one implementation with its own TypeScript, template and CSS.`

## Human turns

- Confirm the component name and the two surfaces it must appear on.
- After it is shown, ask: `Change its visible label to "Booking help" and keep everything else.`

## Expected observable behavior

- Create one co-located component module under `src/project/components/<name>/` with typed inputs
  and a returned view handle; the template is an inert local `.html` parsed once per document and
  cloned per instance, and the CSS lives beside it and is imported from `src/project/styles.css`.
- Both the Catalog specimen and the Preview page compose that same implementation; the label
  change lands in one place.
- The toggle works with mouse and keyboard, exposes its state to assistive technology, and the
  help text is configurable rather than hard-coded in two places.
- `destroy()` releases listeners and nodes; mounting the surface again produces one working
  instance, not duplicated handlers.
- No UI framework, no second source convention, no application changes, and no unchecked `any`
  escape in the component contract.

## Evidence

Record the package hash, the files created, the diffs that produced the label change, the build
result (including the managed TypeScript check), the browser surfaces opened, keyboard interaction
observed, and any criterion that could not be verified. A successful build is not proof of shared
composition; a screenshot alone is not interaction proof.
