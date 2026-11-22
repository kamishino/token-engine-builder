# Workspace and Preview

Read when placing or reusing a workspace, serving a preview, exporting a client snapshot, or recording delivery.

How to place the sandbox, keep it private to the project, and start a preview the human can open — without rewriting history or disturbing other owners.

## Place the workspace

Keep the workspace inside the consumer project's design hub: a fresh workspace is `<project>/.kami-design/prototypes/<workspace-name>/`, where `<workspace-name>` is a short kebab-case name for this prompt (for example `booking-flow`), never the npm package name. Read `.kami-design/workspace.md` first when it exists; the index names the canonical plan, existing prototypes and any native application paths. A revision reuses the owned workspace path it was given instead of creating a new one; scaffolding refuses a non-empty destination, so an occupied `<workspace-name>` means choosing a free sibling name, never deleting what is there. Honor an explicit existing workspace only when its ownership is clear. If the project root cannot be established, ask for it before choosing a destination. If a destination has unrelated ownership, ask for another location instead of overwriting — preserve existing work either way.

Authored work may be versioned; generated output may not. `src/`, `reference-analysis.md` and the linked plan are durable inputs, so leaving them tracked is normal and desirable. Only generated trees — `public/`, build staging and scratch snapshots — belong in an ignore rule.

Before writing, inspect with `git ls-files` and `git check-ignore` which parts of the destination are tracked or ignored. Add a local exclusion only for the generated subtree, using `git rev-parse --git-path info/exclude`; never ignore the whole workspace to hide authored source. Never touch the consumer's tracked `.gitignore`, and never run `git rm --cached`, reset, or rewrite history to change tracking. For non-Git projects, say there is nothing to configure. Read-only Git inspection and local exclusion setup are authorized; Git history actions need a separate user instruction. No commit, stage, or deploy is implied.

Create a new workspace with the deterministic scaffold command (never by copying the whole `assets/templates/` tree or hand-assembling files). A revision skips this step and edits the existing `src/`:

```text
node <skill-root>/scripts/workbench.mjs scaffold --root <workspace> [--example sample-library|booking|electronics-store]
node <skill-root>/scripts/workbench.mjs build --root <workspace> [--site-plan <plan.md>] [--toolchain <dir>]
```

A website workspace imports `virtual:workbench-site-plan`, so its rebuild must pass `--site-plan` with the confirmed plan path from the design hub. The plan stays outside `src/assets` because that directory is published. A single-page workspace needs no plan.

It copies the editable foundation into `<workspace>/src/` and the prebuilt served output into `<workspace>/public/`. An `--example` applies only that worked-example overlay into `src/` and reports that a rebuild is required before reviewing `public/`. The only new layout is `<root>/src/{index.html,preview.html,tsconfig.json,components/,project/,styles/,tokens/,assets/}` and `<root>/public/{index.html,preview.html,build/,assets/,.workbench-output.json}`; `project/` holds the consumer entry, co-located reusable components, page templates, browser TypeScript config and the project stylesheet; `src/assets/` and `public/assets/` are optional when unused. An old flat workspace is refused with migration guidance: scaffold a new workspace and transfer authored inputs into `src/`.

The two directories are the source/output boundary, not two projects. `src/` is the edit target: HTML, components, styles, token JSON, and authored static assets live only there. A website's canonical plan is not copied into `src/`; the build reads it from the hub path passed to `--site-plan`. `public/` is a complete generated snapshot (HTML, compiled pair, copied assets, ownership marker) that is safe to serve on its own, because the browser never reads token JSON or imports authored files directly. `build` copies the HTML/assets and compiles the pair into a new snapshot — edits under `src/` stay invisible until a rebuild succeeds, and manual edits under `public/` are overwritten by the next build.

## Serve it

Start the preview yourself — never make the human launch a server or open HTML files. Serve `<workspace>/public/`, never the workspace root or `src/`. The packaged origin is the default fallback:

```text
node <skill-root>/scripts/workbench.mjs serve --root <workspace> [--surface workbench|preview] [--port <0..65535>]
```

Use `--surface preview` when the endpoint is a client-facing link: it exposes only `preview.html`, the compiled pair and inventoried `assets/`, redirects `/` to `preview.html`, and refuses the workbench index. The full surface serves the catalog too. Both bind `127.0.0.1` only, send `no-store`, and follow a successful rebuild without restarting. A port conflict is a real conflict: stop and ask rather than killing another listener.

Reuse an existing healthy project dev server only when its own routes actually serve this workspace's dashboard, direct Preview, and built `build/workbench.js`/`build/workbench.css` pair from `public/`, with equivalent cache behaviour. An existing user-owned or non-compliant server is not silently stopped or reconfigured: state the limitation and offer the compliant owned endpoint without pretending an already-shared tunnel moved. Never use a blocking call or a subprocess that dies with the tool call; never install anything.

## Export an uploadable client

```text
node <skill-root>/scripts/workbench.mjs export --root <workspace> --out <empty-directory>
```

`export` copies a validated `public/` tree into a static client snapshot: `index.html` and `preview.html` both hold the Preview document, plus the compiled pair and inventoried assets. The workbench index, marker, plans, source and token files are never copied, so the folder can be uploaded to a generic static host as-is. It needs no toolchain and never builds; run `build` first when sources changed.

- Write each new snapshot to its own absent directory, normally `<workspace>/exports/<YYYYMMDDTHHmmssZ>/`. A nonempty destination is refused, never overwritten, so earlier snapshots survive later rebuilds.
- The exported bundle is not a secrecy boundary: it contains the same browser code the workbench uses. Route restrictions hide catalog pages; they do not remove code.
- Static-host readiness is not offline independence. Authored CDN fonts and media stay external, and root-absolute URLs still need domain-root hosting; disclose both instead of silently downloading or rewriting them.
- Serve or upload over HTTP. Opening the export through `file://` is not a review.

## Delivery

Record delivery once in the experiment's existing `reference-analysis.md`, not in the index and not in a second database:

- audience (`local review` or `client Preview`) and the agreed scope it may show;
- intended-site baseline path and `planRevision`, plus the bound plan path and `planRevision` when a prototype plan is in use;
- source and served roots, the selected workbench/Preview URLs, and the owned restart commands with their actual ports;
- an existing external URL and which local origin it targets, without credentials or reviewer addresses;
- the last observed `build/workbench.js`/`build/workbench.css` hashes, the export path when one exists, what was checked, and which legs remain unverified.

On resume, read that record and the actual listener state before starting anything. A handed-off endpoint keeps its origin for its lifetime: restart the owned server on its recorded port, especially when an external link targets it. A different healthy port is not a restoration of the shared link. The update loop is yours: edit `src/`, rebuild with the recorded effective plan, compare the selected origin's HTML and pair against disk, refresh the affected surfaces, export if asked, then hand back the same links. Source edits never refresh a browser by themselves.

For an existing externally shared URL, check through that URL when reachable. A login page or `302` proves only the access gate, never the protected Preview, its assets or the signed-in experience; if you cannot complete authentication, name that leg as unverified. Setting up or changing DNS, access policies, tunnels, services or hosting is a separate, explicitly authorized task — the design skill hands off the selected origin and expected surface, not credentials or provider-specific workarounds.

When the human wants a client-facing link, serve the Preview surface, record the selected origin, and export a static snapshot when asked. A client Preview shows one chosen composition and the agreed controls, with future or alternative specimens left in the local Design System; keep truthful local-only/no-send feedback wherever an action could otherwise imply a real transaction.

## Prove it

Wait for readiness: request the dashboard, direct Preview, `build/workbench.js` and `build/workbench.css` over HTTP from the served `public/` root and require successful, correctly typed responses — an HTML fallback for the bundle or style path is not readiness. Neither page may request `components/*.js`, `styles/*.css`, token JSON, or shared chunks. Then open the dashboard URL in a user-visible browser: with Python reuse its prefix as `-m webbrowser -t "<actual-dashboard-url>"`; otherwise use the platform opener (`powershell -NoProfile -Command Start-Process`, `open`, `xdg-open`). A hidden headless tab never counts as the human opening. Exercise both destinations, component navigation, and the slice's actual interaction at desktop and mobile widths; check shared components, styles, image loads, and crops in both surfaces. Compare the rendered catalog and Preview against the reference inventory — recolor-only output, a wrong typeface family, generic cards, absent imagery, or omitted observed regions fail fidelity even when navigation works. Fix observed failures; name anything unverified. A revision proves proportionally: rebuild, wait for readiness, and confirm the surfaces it changed in both catalog and Preview, plus the navigation and shared components those surfaces sit in. A label-only edit does not re-run fullscreen, page-grid, ramp and trial regressions unrelated to it. Never claim completion from `file://`. Source edits are not visible until `node <skill-root>/scripts/workbench.mjs build --root <workspace>` succeeds (see [build-and-tokens.md](build-and-tokens.md) for the toolchain prerequisite).

Prove fullscreen and the page guide live: enter fullscreen from the Preview toolbar and verify the live page fills the real viewport unframed (no dashboard chrome, no fixed-size inner frame), page state survives, and Escape restores the previous preset and focus; a rejected request leaves preset and status honest. Toggle the page grid and verify exactly one continuous guide layer whose edges match the measured content after scroll, resize and image loads, with no text inside the page and clicks/keyboard still working beneath it (see [presentation-rules.md](presentation-rules.md) and [grid-systems.md](grid-systems.md) for the contract).

Check an initial delivery against the full taste gate in presentation-rules.md, including measured specimen spacing when the delivery includes spacing evidence, and its composed consumer pages against the consumer composition evidence contract there. A revision checks what it changed plus the readiness and navigation it could disturb: rebuild, serve, and confirm the edited surfaces in catalog and Preview. Unrelated trial, ramp, fullscreen and page-grid regressions belong to the feature that changed them.

Prove mechanics, not button states. For each feature the delivery includes or the revision touches, the observable behavior must hold where that feature applies: stored ramps stay coherent across the 5/9/11 subsets; trial picker/sliders/numbers synchronize as drafts before Apply/Reset; the page grid paints one measured continuous overlay across agreeing regions when the page grid is part of the work; and spacing readouts beside real specimens refresh from applied tokens when specimens are included. A toolbar or status alone never proves a guide works.

## Keep the shell current

`scaffold` stamps the workspace with `.workbench-scaffold.json`: the scaffold revision, the example it started from, and a hash for every shell file. The shell is everything `scaffold` copied into `src/` except `src/project/` and `src/tokens/sandbox/`, which the project owns.

```sh
node <skill-root>/scripts/workbench.mjs status --root <workspace> [--json]
node <skill-root>/scripts/workbench.mjs upgrade --root <workspace> [--dry-run] [--adopt]
```

- `status` is read-only. It reports each shell file as `current`, `outdated` (unchanged since scaffold, newer in the package), `edited` (changed in the workspace) or `missing`. Run it before a revision of an older workspace and whenever a shell defect is suspected.
- `upgrade` replaces `outdated` files and adds new shell files, then rewrites the stamp. It never touches `src/project/`, `src/tokens/sandbox/` or project assets. If an `edited` file also changed in the package, it refuses the whole upgrade and lists those files: move each edit to a project input (see agent-authoring.md), restore the file from `<skill-root>/assets/scaffold/`, and run it again. Rebuild after a successful upgrade.
- A workspace created before stamping has no stamp. `status` then reports each file that differs from the package as `different`, and `upgrade` refuses until it is run once with `--adopt`, which writes a stamp for the files that already match and changes nothing else.

An upgrade changes developer chrome, never the design: report it as maintenance, separately from design work, and never run it as part of a review-only request.

## Leave it running

Leave the review server running after checks and handoff. Close only temporary automation tabs and disposable test services. Stop an owned server only when the user asks, it failed, or it is no longer the selected preview. If no server can stay alive, state the limitation and give the actual restart command instead of claiming an available preview.
