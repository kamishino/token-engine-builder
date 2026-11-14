---
'token-engine-builder': patch
---

Normalise skill prose to one line per paragraph and enforce it:

- Reflow every `src/skills/**/*.md` file so sentences are no longer split across source lines, matching how the published skill already reads.
- Scope Prettier to that corpus with `proseWrap: "never"`, keep generated `skills/` output ignored, and add `npm run format:skills` to `npm run check` so the drift cannot return silently.
