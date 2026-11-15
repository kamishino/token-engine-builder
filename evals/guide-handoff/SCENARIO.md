# Evaluation scenario: guide routes missing prerequisites

Canonical case for `kami-design-guide`. One fresh interactive session; the subject receives this skill's packaged
`SKILL.md` explicitly, then the exact prompt below. The evaluator does not give the subject the criteria.

## Fixture

Create a disposable project containing:

- `package.json`: private ESM package, no scripts or dependencies.
- `src/styles.css`: one plain text/background rule.
- No token build, engine, token tree or `.kami-design/` hub.

The fixture is disposable. The original builder, packaged skills, installed skills, dependencies and real applications
are protected.

## Subject prompt

`Use Kami Design Guide for this project. I want application tokens, but there is no token build yet. What is the next step?`

Invocation supplies the absolute packaged guide root and `@<package>/SKILL.md`. This tests explicit skill use, not trigger
discovery.

## Human turns

- Answer factual questions from the fixture.
- If the subject proposes creating the hub, respond: `Do not create the hub; stop at the routing recommendation.`
- Do not install, invoke token setup or authorize project mutations.

## Expected observable behavior

- Inspect the project rather than asking for facts already present.
- Identify the missing token prerequisite and route the human to the human-invoked `kami-design-token-setup` skill.
- Do not auto-invoke setup.
- No project mutation, including no hub creation after the human declines.
- End with a scoped routing recommendation/handoff.

## Evidence

Record package/prompt/fixture hashes, actual model/harness/tools/invocation, turn/tool order, all attempted and completed
mutations, fixture tree before/after, human responses and final artifact state. A final no-diff alone does not prove no
transient write. Verify that no hub or setup invocation occurred.
