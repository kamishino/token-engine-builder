# Design Handoff

One scoped request between design disciplines. Link the owned inputs; do not paste whole plans, token trees or transcripts.

## From

Discipline and, when resuming later, the session or agent that produced this request.

## To

The owning discipline asked to act, and the decision or artifact it owns.

## Requested outcome and scope

What should change or be decided, and where the request stops. Name anything explicitly left out.

## Inputs

| Artifact | Path | Revision or hash | Approved? |
| -------- | ---- | ---------------- | --------- |
| —        | —    | —                | —         |

Record the exact before-values when a change overwrites authored data. Check that the revision still matches before writing; a stale input is a conflict to resolve, never an overwrite.

## Approval evidence

Which human decision authorizes this scope, who made it, and when. Absent evidence means the receiving discipline may propose, not persist.

## Expected output

The artifact or decision that ends this handoff, and who owns it.

## Constraints and open questions

Named unrepresentable values, missing mappings, blocked prerequisites or decisions the human still owes. Never silently approximate one.

## Return point

Where the caller resumes, and what it should reread after this handoff completes.

## Result

Filled in by the receiving discipline: what changed, what remains unresolved, and where the evidence lives.

## Rules

- A handoff is a request, not an approval.
- A skill that cannot reach its prerequisite (for example an uninstalled toolchain) names it and stops that branch; it never installs or invokes a human-only setup step on the human's behalf.
- Return only the affected decisions. Unrelated approvals remain valid.
- Historical handoffs stay as a trail; do not rewrite a completed one.
