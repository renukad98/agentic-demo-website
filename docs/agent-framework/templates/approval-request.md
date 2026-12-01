# Scoped human approval request

This template records a proposal and the owner’s decision. Follow the [current approval policy](../approval-policy.md) for eligible operations, exact previews, and verification.

- Request ID / prepared at:
- Operation (one action or an explicit enumerated list):
- Service / account context / exact project or repository / base and head if relevant:
- Exact payload or diff path (show its concrete content to the human):
- Payload/diff SHA-256 / artifact revision / scoped file manifest:
- Current source/story/test revision or hashes:
- QA gate report and evidence revision:
- Duplicate review / existing remote state:
- Expected side effects and created/updated objects:
- Recovery limits / uncertain-write reconciliation plan:
- Connector capability and safeguard verification:
- Scope expiration / conditions invalidating approval:

## Human decision (populate only from an actual response)

- Decision: pending / approved / declined.
- Human response reference and exact scope:
- Time / conditions:

Do not infer approval from silence, a skill invocation, a preview token or previous read access. Changed payloads, targets or stale QA evidence require renewed review. A demo approval token is an additional technical safeguard, not trusted human authorization.

## Operation outcome

- Preflight scope/hash comparison:
- Operation timestamp / actual result / verified remote IDs:
- Read-back evidence:
- Partial or uncertain outcome / next action:
