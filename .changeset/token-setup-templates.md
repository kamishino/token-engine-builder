---
'token-engine-builder': patch
---

Make a fresh `kami-design-token-setup` installation pass its own checks. The Prettier template now formats at 100 columns, matching the shipped token seeds, and the Biome template uses single quotes and reads its schema from the installed package, so neither formatter fails on files the skill itself writes. Both ignore the engine's `.token-engine-*.json` files and the engine copy under `.kami-design/tools/`. Config templates take an `__OUT_DIR__` placeholder instead of a hardcoded `build/`. `detection-and-defaults.md` now names the default configs, scripts and both placeholders, and tells projects with their own formatter which ignore entries to add. `fork-biome.md` points at the template instead of carrying a copy, the unused `target-README.md` is removed, and the final report recommends what to commit and what to git-ignore. A new test assembles a fresh setup and runs Prettier, Stylelint, Sass and Biome on it.
