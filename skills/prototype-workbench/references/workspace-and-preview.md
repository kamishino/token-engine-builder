# Workspace and Preview

How to place the sandbox, keep it private to the project, and start a preview the human can open — without rewriting history or disturbing other owners.

## Place the workspace

Keep the workspace inside the consumer project: the project root's `.prototype-workbench/` directory, named after that directory's basename (not the npm package name). Honor an explicit existing workspace only when its ownership is clear; an external location is an explicit exception and must also have a working HTTP preview. If the project root cannot be established, ask for it before choosing a destination. If a destination has unrelated ownership, ask for another location instead of overwriting — preserve existing work either way.

Before writing, confirm with `git ls-files` that the chosen root has no tracked files. If workspace content is already tracked, report that it is not private and ask for a fresh location; never run `git rm --cached`, reset, or rewrite history to make it private. For Git projects, check `git check-ignore` first; if it is not ignored, resolve the local exclusion with `git rev-parse --git-path info/exclude`, append the root-relative escaped rule for the actual workspace without duplicating entries, and verify with `git check-ignore`. Never touch the consumer's tracked `.gitignore`. For non-Git projects, keep the workspace local and say there is no Git exclusion to configure. Read-only Git inspection and local exclusion setup are authorized; Git history actions need a separate user instruction. No commit, stage, or deploy is implied.

Create the workspace with the deterministic scaffold command (never by copying
the whole `assets/templates/` tree or hand-assembling files):

```text
node <skill-root>/scripts/workbench.mjs scaffold --root <workspace> [--example sample-library|booking]
```

It copies the editable foundation into `<workspace>/src/` and the prebuilt
served output into `<workspace>/public/`. An `--example` applies only that
worked-example overlay into `src/` and reports that a rebuild is required
before reviewing `public/`. The only new layout is
`<root>/src/{index.html,preview.html,components/,styles/,tokens/,assets/}`
and `<root>/public/{index.html,preview.html,build/,assets/,.workbench-output.json}`;
`src/assets/` and `public/assets/` are optional when unused. An old flat
workspace is refused with migration guidance: scaffold a new workspace and
transfer authored inputs into `src/`.

The two directories are the source/output boundary, not two projects.
`src/` is the edit target: HTML, components, styles, token JSON, and authored
static assets live only there. `public/` is a complete generated snapshot
(HTML, compiled pair, copied assets, ownership marker) that is safe to serve
on its own, because the browser never reads token JSON or imports authored
files directly. `build` copies the HTML/assets and compiles the pair into a
new snapshot — edits under `src/` stay invisible until a rebuild succeeds,
and manual edits under `public/` are overwritten by the next build.

## Serve it


Start the preview yourself — never make the human launch a server or open HTML files. Serve `<workspace>/public/`, never the workspace root or `src/`. Reuse a healthy project dev server only when its own routes actually serve this workspace's dashboard, direct Preview, and built `build/workbench.js`/`build/workbench.css` pair from `public/`; otherwise start a suitable project command. For a vanilla workspace without one, discover an installed Python 3 runtime in order `python3`, `python`, `py -3` (probe the version first) and start it with `-u -m http.server 0 --bind 127.0.0.1 --directory "<absolute-workspace-path>/public"`. Let the OS assign the port, read it from the output, and start it as a named long-lived service or integrated-terminal task so it survives handoff. Never use a blocking call or a subprocess that dies with the tool call; never install anything; never terminate or reconfigure another owner's server.

## Prove it

Wait for readiness: request the dashboard, direct Preview, `build/workbench.js` and `build/workbench.css` over HTTP from the served `public/` root and require successful, correctly typed responses — an HTML fallback for the bundle or style path is not readiness. Neither page may request `components/*.js`, `styles/*.css`, token JSON, or shared chunks. Then open the dashboard URL in a user-visible browser: with Python reuse its prefix as `-m webbrowser -t "<actual-dashboard-url>"`; otherwise use the platform opener (`powershell -NoProfile -Command Start-Process`, `open`, `xdg-open`). A hidden headless tab never counts as the human opening. Exercise both destinations, component navigation, and the slice's actual interaction at desktop and mobile widths; check shared components, styles, image loads, and crops in both surfaces. Compare the rendered catalog and Preview against the reference inventory — recolor-only output, a wrong typeface family, generic cards, absent imagery, or omitted observed regions fail fidelity even when navigation works. Fix observed failures; name anything unverified. Never claim completion from `file://`. Source edits are not visible until `node <skill-root>/scripts/workbench.mjs build --root <workspace>` succeeds (see [build-and-tokens.md](build-and-tokens.md) for the toolchain prerequisite).

Prove fullscreen and the page guide live: enter fullscreen from the Preview toolbar and verify the
live page fills the real viewport unframed (no dashboard chrome, no fixed-size inner frame), page
state survives, and Escape restores the previous preset and focus; a rejected request leaves preset
and status honest. Toggle the page grid and verify exactly one continuous guide layer whose edges
match the measured content after scroll, resize and image loads, with no text inside the page and
clicks/keyboard still working beneath it (see [presentation-rules.md](presentation-rules.md) and
[grid-systems.md](grid-systems.md) for the contract).

## Leave it running


Leave the review server running after checks and handoff. Close only temporary automation tabs and disposable test services. Stop an owned server only when the user asks, it failed, or it is no longer the selected preview. If no server can stay alive, state the limitation and give the actual restart command instead of claiming an available preview.
