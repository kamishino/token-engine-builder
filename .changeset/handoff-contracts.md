---
'token-engine-builder': minor
---

Make two skill handoffs agree on their artifact. `kami-design-token-setup` now records its result in the hub index's `Application target` section, which gains `Build command` and `Styles root`, and `kami-design-tokens` reads the token root, engine, build command and outputs from there. Adopting prototype tokens now requires an adoption handoff: `kami-design-prototype` saves the revision brief beside its record and writes `.kami-design/handoffs/<prototype-name>-tokens.md` once the human authorizes adoption, and `kami-design-tokens` stops when that file or its authorization is missing. The guide's workspace explorer shows the styles root and never treats the build command as a path.
