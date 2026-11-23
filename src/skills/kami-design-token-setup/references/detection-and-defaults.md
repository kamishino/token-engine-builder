# Detection & Defaults Reference

Read in step 1 to classify the toolchain slots and resolve paths, and whenever a step names a package-manager command, a config or the engine copy.

Audit matrix and default tooling configuration for `kami-design-token-setup`.

---

## Contents

- 1. Toolchain Slot Matrix
- 2. Package manager and its commands
- 3. Path resolution
- 4. Default configs and scripts
- 5. Engine copy: install, check, upgrade

## 1. Toolchain Slot Matrix

| Tool Slot | Evidence of Presence (Keep) | Pinned Default Package(s) | Switch Keyword |
| :-- | :-- | :-- | :-- |
| **Formatter** | `.prettierrc*`, `prettier.config.*`, `"prettier"` in `package.json` | `prettier@^3` | `biome` |
| **Alternative Formatter** | `biome.json`, `biome.jsonc`, `"@biomejs/biome"` in `package.json` | `@biomejs/biome@^2` | `prettier` |
| **Style Linter** | `.stylelintrc*`, `stylelint.config.*`, `"stylelint"` in `package.json` | `stylelint@^17`<br>`stylelint-config-standard-scss@^17`<br>`postcss-scss@^4` | `none` |
| **Token Engine** | `.kami-design/tools/token-engine/scripts/token-engine.mjs`, `tokens/**/*.tokens.json` | _(Copied from the skill; no package install)_ | — |
| **Existing Token Compiler** | `sd.config.*`, `style-dictionary.config.*`, `terrazzo.config.*`, `"style-dictionary"`, `"@terrazzo/cli"`, or a `tokens:build` script | _(Replaced by the engine only after review)_ | — |
| **CSS Architecture** | `.scss` files, `"sass"` in `package.json` | `sass@^1` | `itcss`, `tailwind`, `smacss` |
| **CSS Transformer** | `postcss.config.*`, `.postcssrc*`, `"lightningcss"`, `"postcss"`, `transformer: 'lightningcss'` in a Vite config | _(None by default)_ | `lightning`, `postcss` |
| **Tokens Directory** | `tokens/**/*.tokens.json` | _(Scaffolds 3-tier seeds)_ | — |
| **Styles Directory** | `src/styles/` or `styles/` | _(Scaffolds 7-1 partials)_ | — |

Step 2 presents this matrix per slot with the evidence actually found — detection is never surfaced as bare defaults.
---

## 2. Package manager and its commands

Determine the package manager from the lockfile in the project root, and use its forms everywhere a step says `<pm-run>` or `<pm-exec>`:

| Lockfile | Manager | Install | `<pm-run>` | `<pm-exec>` |
| :-- | :-- | :-- | :-- | :-- |
| `pnpm-lock.yaml` | pnpm | `pnpm add -D <pkgs>` (add `-w` at a workspace root) | `pnpm run` | `pnpm exec` |
| `yarn.lock` | yarn | `yarn add -D <pkgs>` | `yarn run` | `yarn run` |
| `bun.lockb` or `bun.lock` | bun | `bun add -d <pkgs>` | `bun run` | `bunx` |
| `package-lock.json`, or none of the above | npm | `npm install -D <pkgs>` | `npm run` | `npx --no` |

_Guard_: If `.pnp.cjs` is detected (Yarn Plug'n'Play), stop execution and notify the user that Yarn PnP is unsupported.

In a monorepo, install packages in the workspace package that owns the stylesheets, and put `tokens:build` where the project keeps its other build scripts. State both choices in the plan.

---

## 3. Path resolution

Resolve three paths before planning, each relative to the project root, and state them in the plan. Take the first rule that applies.

**Token root**

1. The hub's `Application target` records one: use it.
2. A `*.tokens.json` tree already exists: its root is the directory that holds `primitive/`, wherever that is. Never move it.
3. A monorepo has a design-system or tokens package: `packages/<name>/tokens`.
4. Otherwise `tokens`.

**Derived-output directory**

1. The hub's `Application target` records one: use it.
2. An existing token build script names an output directory, or the application already imports `tokens.css` from one: use that directory.
3. The token root sits in a package: `packages/<name>/dist`.
4. Otherwise `build`.

**Styles root**

1. `src/styles/` exists: `src/styles`.
2. `styles/` exists at the root: `styles`.
3. `src/` exists: `src/styles`.
4. Otherwise `styles`.

In a monorepo the styles root is inside the application package that owns the stylesheets (`apps/<name>/src/styles`).

---

## 4. Default configs and scripts

The installed engine writes the configs; never type or copy one by hand. Run it once with an option for each slot, passing `none` for every slot the project already fills:

```sh
node .kami-design/tools/token-engine/scripts/token-engine.mjs scaffold --root . --formatter prettier --linter stylelint --css sass --styles-root src/styles --out build
```

| Slot | Option | Writes | Scripts to add when missing |
| :-- | :-- | :-- | :-- |
| Formatter | `--formatter prettier` | `.prettierrc.json`, `.prettierignore` | `"format": "prettier --write ."`, `"format:check": "prettier --check ."` |
| Formatter (fork) | `--formatter biome` | `biome.json` | See [`fork-biome.md`](fork-biome.md) |
| Style linter, Sass | `--linter stylelint --css sass` | `stylelint.config.mjs` | `"lint:styles": "stylelint \"<stylesRoot>/**/*.scss\""` |
| Style linter, plain CSS | `--linter stylelint --css css` | `stylelint.config.mjs` | `"lint:styles": "stylelint \"<stylesRoot>/**/*.css\""` |
| Style linter, Tailwind | `--linter stylelint --css tailwind` | `stylelint.config.mjs` | `"lint:styles": "stylelint \"<stylesRoot>/**/*.css\""` |
| Transformer (fork) | `--transformer postcss` | `postcss.config.mjs` | See [`fork-css-transformers.md`](fork-css-transformers.md) |

- `--styles-root` and `--out` take the styles root and derived-output directory from §3. The engine writes them into the ignore lists and overrides, so the configs match this project.
- `scaffold` refuses to overwrite: an existing file is reported and left alone, and the command exits 3. Pass `none` for that slot instead of `--force`.
- `--dry-run` lists the files it would write. Use it to fill the plan.
- The written configs already ignore `**/.token-engine-*.json` and `.kami-design/tools/`: the engine writes its audit stamp into the token root on every audit, and the engine copy is vendored runtime.

When the project already has a formatter, keep its config. Propose adding the derived-output directory, `**/.token-engine-*.json` and `.kami-design/tools/` to that formatter's ignore file in the plan, because the project's own format check will otherwise fail on files this setup creates.

The Sass starter tree is `templates/styles/`, applied through [`sass-7-1-bem.md`](sass-7-1-bem.md) §1.1.

---

## 5. Engine copy: install, check, upgrade

The project-local engine lives at `.kami-design/tools/token-engine/`, with an `engine.json` stamp that records its version. The installed skill's engine manages it:

```sh
node <skill-root>/scripts/token-engine.mjs install --root . --check
node <skill-root>/scripts/token-engine.mjs install --root . [--upgrade] [--dry-run]
```

`--check` is read-only. What each state means for the plan:

| State | Meaning | Setup does |
| :-- | :-- | :-- |
| `missing` | No engine copy | Plans a fresh install |
| `current` | The copy matches this package | Keeps it; nothing to install |
| `outdated` | The copy is from an older package | Plans an upgrade, stating both versions |
| `unstamped` | A copy with no stamp, installed before stamping existed | Plans an upgrade, stating that the installed version is unknown |
| `newer` | The copy is from a newer package than the installed skills | Stops: the human updates the installed skills first |

`install` copies the engine script, its templates and its assets, then writes the stamp. It replaces only those engine resources: authored tokens, derived outputs, project configs and any other file are never touched. It refuses to replace an existing copy without `--upgrade`, and it never downgrades.

After an upgrade, run step 4 in full. A newer engine can audit more strictly than the one it replaced; report a new failure as a finding for `kami-design-tokens`, and do not edit tokens to clear it.
