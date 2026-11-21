---
'token-engine-builder': minor
---

`token-engine` now parses flags strictly from its command declarations. An unknown flag, a stray positional, a repeated flag or a valued flag with no value exits 2 with the usage line instead of being ignored: `build --out` no longer falls back to `build`, and `generate --force` is rejected because `generate` never took it. `--flag=value` is accepted everywhere. Closed sets are validated (`--formatter`, `--linter` and `--css` on `scaffold`/`route`, `--format` on `build`), and a non-numeric `--min-ratio` or `--min-apca` exits 2. `init` accepts only its own flags, and a flag-first invocation such as `token-engine --root . --help` is treated as `sync`.
