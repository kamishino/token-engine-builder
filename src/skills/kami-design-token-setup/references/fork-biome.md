# Fork: Biome Formatter & Linter

Read when Biome replaces Prettier.

Instructions for substituting Biome in place of Prettier.

---

## 1. When to Choose Biome

Biome is a single-binary Rust-based linter and formatter that provides instant execution speeds without Node runtime overhead.

_Note_: Because Biome does not parse complex SCSS ASTs or enforce CSS-specific token rules, **Stylelint is retained alongside Biome** to guard token discipline (`color-no-hex`) and BEM selectors.

---

## 2. Package Changes

Install `@biomejs/biome` instead of `prettier`:

```bash
# npm
npm install -D @biomejs/biome@^2

# pnpm
pnpm add -D @biomejs/biome@^2

# yarn
yarn add -D @biomejs/biome@^2

# bun
bun add -d @biomejs/biome@^2
```

Do not install `prettier`, and do not write `.prettierrc.json` or `.prettierignore`.

---

## 3. Configuration Scaffolding

Write `biome.json` with the installed engine, as described in [`detection-and-defaults.md`](detection-and-defaults.md) §4:

```sh
node .kami-design/tools/token-engine/scripts/token-engine.mjs scaffold --root . --formatter biome --linter none --styles-root src/styles --out build
```

Do not retype the file from memory; the engine writes it from the packaged template.

What the template decides:

- It formats at 100 columns with single quotes, matching the shipped token seeds, Sass starter and Stylelint config, so a fresh setup passes `biome check` unchanged.
- It skips the derived-output directory, the generated Sass bridge, the engine's `.token-engine-*.json` files and the engine copy under `.kami-design/tools/`.
- Its `$schema` points at the installed package, so the config never lags the CLI version. If the project keeps `node_modules` elsewhere, correct that one path.

---

## 4. Script Updates (`package.json`)

Wire Biome into npm scripts:

- `"format"`: `"biome check --write ."`
- `"format:check"`: `"biome check ."`

---

## 5. Verification

Format and verify Biome runs cleanly:

```bash
npm run format
npm run format:check
```

Expected output: all files formatted and linted with zero errors.
