# Local publication plan

- Story / run ID / target project:
- Accepted requirements/test-case revisions:
- Eligibility evidence for the selected operation:
- Plan revision / payload hash:

## Xray candidates

| Local case ID | Requirement IDs | Existing candidate IDs | Duplicate decision / rationale | Exact payload path      | Planned action               | Approval reference | Confirmed remote ID / outcome |
| ------------- | --------------- | ---------------------- | ------------------------------ | ----------------------- | ---------------------------- | ------------------ | ----------------------------- |
| `<TC ID>`     | `<REQ IDs>`     | `<actual IDs or none>` | `<content review>`             | `<local JSON/Markdown>` | create / reuse / link / none | pending            | pending                       |

Record the exact target, case IDs, summaries, ordered steps, optional folder, duplicate decisions, and proposed same-Story links. Verify the current tool schema and record query pagination. One exact preview can cover listed Manual Test creations and Story links when the [selected publication route](../approval-policy.md#opt-in-agent-08-manual-tests-and-story-links) permits it. Test Plan creation and its Story link use their [own approval route](../approval-policy.md#chat-approved-test-plan-and-story-link).

## Playwright results import

- Verified Story, Test Plan, JUnit report revision, and published case-to-Test mappings:
- Dry-run preview with exact payload and skipped or unpublished cases:
- Local import approval reference and verified Test Execution key:

Use the [existing per-Story results route](../approval-policy.md#per-story-playwright-results-import). A local import requires its own exact preview and owner approval. Eligible pushes to `main` use the existing CI import under the same policy. Keep manual and exploratory verdicts in the local run report.

## GitHub proposal (after local QA gate)

- Verified repository / base / head:
- Exact file manifest, diff and revision/hash:
- Local PR title/body with behavior, validation and limitations:
- Separate staging, commit, push, and PR approval references. The owner merges manually.

## Final Jira proposal

- Desired status and actual valid transition metadata:
- Required preceding Xray and PR outcomes:
- Exact payload and separate approval reference:

## Reconciliation ledger

For every approved operation record attempted action, confirmed IDs, read-back evidence, uncertain outcomes and recovery owner. Never auto-delete or blindly repeat uncertain writes.
