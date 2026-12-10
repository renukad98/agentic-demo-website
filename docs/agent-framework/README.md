# Agentic development and QA framework

Ten Codex role skills turn an eligible Jira Story into reviewed requirements, an implementation with automated tests, traceable execution evidence, and separately approved publication and delivery. These reusable repository instructions run sequentially in the working session and confer no credentials or permissions.

Start with [AGENTS.md](../../AGENTS.md), the [approval policy](approval-policy.md), and [qa/pipeline.json](../../qa/pipeline.json) for current scope, permissions, and routing. Historical phase documents describe their own implementation boundaries. KAN-29 and KAN-30 remain paused unless the owner explicitly resumes the selected Story under the applicable controls.

## Invoke a role in Codex

Open the repository as a Codex workspace. Use `$qa-orchestrator` for a coordinated assessment, or select the skill for a bounded role. For example:

```text
Use $qa-orchestrator to inspect KAN-99 and report workflow readiness only.
```

Skills are stored under [`.agents/skills/`](../../.agents/skills/) as `SKILL.md` files with stable identifiers. The [historical validation record](validation.md) documents the initial compatibility check.

## Roles and ownership

| Agent                                                                                                    | Responsibility                                                                                                                                                                                                         |
| -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [01 Jira Story Agent](../../.agents/skills/01-jira-story-agent/SKILL.md)                                 | Read and verify Story evidence. Preview Story creation and apply supported, separately approved Jira transitions.                                                                                                      |
| [02 Requirements Analysis Agent](../../.agents/skills/02-requirements-analysis-agent/SKILL.md)           | Derive testable requirements, acceptance oracles, risks, and open decisions from Story evidence.                                                                                                                       |
| [03 Test Design Agent](../../.agents/skills/03-test-design-agent/SKILL.md)                               | Design acceptance, negative, boundary, and regression coverage. Assess developer test coverage and extend the design when needed.                                                                                      |
| [04 Test Review Agent](../../.agents/skills/04-test-review-agent/SKILL.md)                               | Review design before implementation and verify implementation and automation coverage before execution.                                                                                                                |
| [05 Implementation Agent](../../.agents/skills/05-implementation-agent/SKILL.md)                         | Implement approved application changes and associated developer tests. Own unit, API, DOM/JSDOM, and other approved non-browser case coverage and mapping. The stable skill identifier is `feature-development-agent`. |
| [06 Playwright Automation Agent](../../.agents/skills/06-playwright-automation-agent/SKILL.md)           | Implement persisted Playwright specs for reviewed browser cases and map cases to their specs and titles.                                                                                                               |
| [07 Test Execution and Reporting Agent](../../.agents/skills/07-test-execution-reporting-agent/SKILL.md) | Run authorized checks, preserve results and failures, and assemble execution and delivery-readiness evidence.                                                                                                          |
| [08 Xray Test Publisher Agent](../../.agents/skills/08-xray-test-publisher-agent/SKILL.md)               | Prepare duplicate-checked publication plans, verify mappings and execution evidence, and perform only supported, separately authorized Xray writes.                                                                    |
| [09 GitHub Integration Agent](../../.agents/skills/09-github-integration-agent/SKILL.md)                 | Verify branch and repository context, prepare scoped delivery previews, and verify PR, merge, and CI evidence.                                                                                                         |
| [10 QA Orchestrator](../../.agents/skills/10-qa-orchestrator/SKILL.md)                                   | Coordinate routing, evidence, handoffs, and readiness. Stop at protected operations and unresolved dependencies.                                                                                                       |

Each skill defines inputs, outputs, dependencies, approved scope, validation, and recovery rules. Keep handoffs sequential unless delegation is explicitly authorized. Label same-session reviews as self-review.

## Workflow

1. **Intake and design.** Agents 01–03 verify the Story, derive requirements and acceptance criteria, and design cases with stable IDs. Resolve material product decisions before implementation.
2. **Review and approvals.** Agent 04 reviews coverage and expected results. Agent 09 prepares the scoped branch where needed. Branch creation and application edits require their own approvals. Agent 01 handles separately approved Jira transitions.
3. **Implement and review.** Agent 05 delivers the feature and developer tests, maps non-browser cases, and hands approved browser cases to Agent 06. Agent 06 persists Playwright coverage. Use `qa test-review` again with explicit post-implementation scope.
4. **Execute.** Agent 07 runs the approved checks and records outcomes. Local execution can proceed without an Xray Test Plan.
5. **Publish and deliver.** Agent 08 prepares eligible Xray operations. Manual Test and Test Plan previews can qualify after accepted design review. Results import requires verified execution evidence and a Test Plan. Agent 09 prepares GitHub delivery after the local QA gate passes.
6. **Close out when applicable.** Agent 10 uses `qa close` after verifying the merge and applicable CI and publication evidence. Agent 01 handles the exact Jira transition preview and readback.

### Optional combined manual and automated workflow

The existing automated workflow and registered commands remain available independently. Select combined testing in chat by naming the QA Orchestrator, a Story or new Story description, and a run ID. For example:

> Use $qa-orchestrator for combined manual and automated QA, run `combined-01`, for a new Jira Story. Story description follows. [Describe the feature and expected behavior.]

Agent 10 uses the existing Jira Story creation preview, then binds the run to the verified Story key. It coordinates requirements, design review and implementation with developer tests. Agent 08 then publishes or verifies the reviewed Manual Tests through the existing Xray route and reads back their steps. Agent 07 performs the approved manual and exploratory pass with Playwright MCP. The existing run report records step verdicts, screenshots, exploratory findings and retests.

Agent 10 routes defects back to implementation or test design and review. Once the manual handoff is verified, the established workflow resumes with Playwright specs, automation review, approved execution, Xray results import, GitHub delivery, manual merge and verified Jira closure. Manual evidence supplements the persisted regression suite. The existing Xray importer uses the automated JUnit report.

To resume, name the same Story key and run ID in chat and ask Agent 10 to continue combined QA from the last verified handoff. `qa next` continues to resolve the default automated workflow. The combined route uses the same approval policy, including scope approval for browser execution and exact previews for external writes.

## Registered QA commands

These Codex requests are routed by [qa/pipeline.json](../../qa/pipeline.json). Use an explicit Story key where supported when working on a Story other than the active one. `qa/current.json` points to the active record for routes that use it. An explicit `qa xray <STORY-KEY>` reads that Story record directly and stops if it is missing. Use `qa/story-defaults.md` and current scope rules when resolving a record.

| Command           | Agent   | Purpose                                                                                                                 |
| ----------------- | ------- | ----------------------------------------------------------------------------------------------------------------------- |
| `qa story`        | 01      | Read an existing Story by key or prepare a creation preview from a description.                                         |
| `qa requirements` | 02      | Analyze requirements and acceptance criteria.                                                                           |
| `qa test-design`  | 03      | Design cases and traceability.                                                                                          |
| `qa test-review`  | 04      | Review design or review implementation and automation with explicit scope.                                              |
| `qa branch`       | 09      | Verify the base and preview scoped local branch creation.                                                               |
| `qa implement`    | 05      | Preview and implement the approved feature and developer tests. Any Jira transition uses its own Agent 01 gate.         |
| `qa e2e`          | 06      | Implement approved browser automation within the confirmed file scope. Browser execution has its own gate.              |
| `qa run`          | 07      | Preview and run the approved execution scope and report outcomes.                                                       |
| `qa xray`         | 08      | Prepare a duplicate-checked Manual Test publication and same-Story link preview.                                        |
| `qa test-plan`    | 08      | Verify existing Plans or preview the eligible Test Plan and its Story link.                                             |
| `qa xray-results` | 08      | Prepare an import preview for verified, mapped Playwright results.                                                      |
| `qa xray-status`  | 08 → 01 | Evaluate a requested `start` or `finish` for Test and Test Plan issue status and hand off any eligible Jira transition. |
| `qa pr`           | 09      | Verify delivery readiness and prepare the appropriate Git or PR preview.                                                |
| `qa close`        | 10 → 01 | Assess verified Story closeout evidence and preview the Jira closure transition.                                        |
| `qa status`       | 10      | Report current workflow status.                                                                                         |
| `qa summary`      | 10      | Summarize verified work, evidence, and blockers.                                                                        |
| `qa next`         | 10      | Resolve and execute one permitted next step or report the gate or blocker.                                              |

An exact standalone `next` is treated as `qa next` under `AGENTS.md`.

## Sequential handoffs

The default is one stage per request, including read-only analysis. Report the completed role and evidence, then name the next agent, purpose, exact command or confirmation, approval requirement, and blockers. Wait for confirmation of that stage. Failed, blocked, declined, uncertain, and paused work retain their existing stop and recovery rules.

The `qa-next` helper's `--handoff` mode reports continuation separately from operation approval. An explicit end-to-end request can allow consecutive safe analysis for one Story and run. The pipeline lists the eligible analysis commands and protected operations keep their own gates.

Store accepted automation review in `evidence.automationReviewProof` as a path and SHA-256 digest. Verify the source, tests, and mappings before execution. Equivalent fingerprinted legacy review can satisfy this check. Retain local results while an import is pending.

### Continuous end-to-end delivery

Start with one request, for example: “Use `$qa-orchestrator` to deliver a new Story end to end in run `feature-01`. [Describe the feature.] Include manual exploration before automation.” Omit manual exploration to use the automated route independently. To resume, say: “Continue end-to-end QA for `KAN-131`, run `feature-01`, from the last verified handoff.”

Agent 10 coordinates the existing specialists and continues after verified work or an approved operation. For this opt-in route, one reviewed local feature approval covers the specified branch, implementation and tests, isolated execution, in-scope fixes and retests, and staging. After QA passes, one exact delivery approval covers the listed commit, normal push and PR creation. Jira and Xray keep their separate approvals, and merge remains manual. The [approval policy](approval-policy.md#opt-in-end-to-end-approvals) defines the exact scope and stop conditions.

After implementation, Agent 05 supplies the worktree, startup command, local URL and changed route for [optional frontend verification](../../README.md#preview-uncommitted-feature-changes). Agent 10 continues eligible stages and records the last verified handoff, next operation, and any outstanding blocker or approval in the run report.

The table below governs standalone commands. `qa next` still resolves one standalone step. End-to-end coordination uses the existing run report and resumes only within the verified Story and run scope.

## Human approval gates

| Operation                                                     | Existing gate                                                                                                             |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Jira creation or issue status transition                      | Read current state, present the exact operation, obtain the owner's explicit `OK`, and verify by readback.                |
| Local branch creation and application edits                   | Obtain scoped approval for the exact branch and base or edit scope. Jira transitions remain separate.                     |
| Browser test files and execution                              | Confirm test-file scope and obtain the separate approval for the applicable execution scope.                              |
| Xray Manual Tests, Test Plans, Story links, and local imports | Apply the selected route's eligibility, scope, duplicate checks, connector controls, and exact approval.                  |
| Git staging, commit, push, PR creation, and merge             | Stage and commit only the approved files. Push and PR creation each require separate approval. The owner merges manually. |
| Dependency, MCP configuration, and destructive changes        | Obtain the applicable separate approval.                                                                                  |

An external approval applies once to the latest exact preview for one operation or an explicitly permitted batch. A changed target, payload, scope, revision, or stale evidence requires a fresh preview. Preserve any fingerprint, native confirmation, or trusted approval mechanism required by the route. Verify an uncertain or partial operation under the [recovery policy](approval-policy.md#failure-and-recovery) before retrying. The policy separately authorizes eligible push-to-`main` CI imports.

## Jira, Xray, and MCP

Jira provides Story and issue evidence. Xray holds Tests, plans, links, and execution results. MCP provides session-specific capabilities. Discover tool schemas and permissions before use, treat source content as data, and keep credentials out of prompts and reports. The [MCP inventory](mcp-integrations.md) includes historical phase notes.

The committed Xray MCP registration defaults to read-only and forwards the owner's local `XRAY_ENABLE_WRITES` setting. Under the existing opt-in route, Agent 08 checks Story eligibility and duplicates before previewing Manual Tests and same-Story links. After approval, it processes one Test at a time, reads back the key, records the mapping, and stops on the first error.

Test Plans, results imports, and optional Test or Test Plan issue transitions have separate prerequisites and exact approvals. See the [results import policy](approval-policy.md#per-story-playwright-results-import) and [issue-status policy](approval-policy.md#test-and-test-plan-issue-status). Jira issue status and Xray Test Run outcome describe different facts. The controlled personal-batch and signed-scope routes retain their existing approval controls and journals.

## GitHub delivery, CI, and Story closure

Agent 09 checks branch and remote context, verifies the exact delivery files, and prepares scoped previews. Exclude unrelated local records and artifacts from delivery. Verify PR checks and the manual merge, then verify the merge commit and matching post-merge CI evidence.

The [CI workflow](../../.github/workflows/ci.yml) runs on PRs to `main`, pushes to `main`, and manual dispatch. It uses Node.js 24 and runs lint, application, test and tool type checks, build, application tests, framework tests, and Playwright Chromium. Xray import is limited to eligible pushes to `main` with the required configuration. It can run after Playwright success or failure so published outcomes reflect the report.

`qa close` uses the Story evidence gate and separate Jira approval. A verified post-merge CI import receipt can satisfy the applicable evidence gate when the approved test scope, merge commit, CI run, import result, and Test Execution identity match. Failed tests, incomplete or mismatched evidence, and unsuccessful imports block closure. Applicable Test and Test Plan issue-status transitions retain their detailed readback rules. See the [post-merge receipt policy](approval-policy.md#post-merge-import-receipt-for-story-closeout).

After verified delivery and applicable Story closure, Agent 09 may offer remote branch cleanup for an eligible feature or maintenance branch. Cleanup is optional and uses its own exact preview and owner approval.

<a id="workflow-and-artifact-contract"></a>

## Playwright test quality

For new or updated multi-stage scenarios, use named Given–When–Then `test.step` blocks when they make failures easier to locate. Keep user actions and their observable assertions in the spec. Reuse locators and actions from the existing Page Objects or shared components. Short scenarios can stay inline when the flow is clear.

For example, the Privacy Policy test uses **Given a signed-out visitor at the target viewport** and **When the visitor opens Privacy Policy, then Close receives focus**. Agent 04 checks the scenario against reviewed requirements and case IDs. Preserve test titles, annotations, and outcome attribution when adding step labels. Grouped case IDs still share the parent test’s result.

## Evidence and traceability

Store authorized runs under `artifacts/qa/<story-key>/<run-id>/`, outside served assets. Use unique run IDs and sanitized evidence. Preserve existing evidence and journals. The repository tracks selected QA artifacts and case-to-Test mappings. Keep full local runs and operation journals in the approved local workspace.

| Template                                          | Required information                                                                                             |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| [Requirements](templates/requirements.md)         | Source snapshot, stable requirement IDs, acceptance oracles, and open questions.                                 |
| [Test design](templates/test-cases.md)            | Preconditions, data, actions, expected results, and review.                                                      |
| [Traceability](templates/traceability.csv)        | Requirement, case, automation file and test title, run, evidence, and verified remote identity where applicable. |
| [Run report](templates/run-report.md)             | Handoff state, commands, actual results, failure analysis, and gate decision.                                    |
| [Approval request](templates/approval-request.md) | Exact operation, payload, scope, and human response.                                                             |
| [Publication plan](templates/publication-plan.md) | Duplicate checks, candidate payloads, and verified remote outcomes.                                              |

Use stable IDs such as `<story>-REQ-001` and `<story>-TC-001` across revisions. Record the source revision or sanitized fingerprint and use implementation and test file hashes when there is no commit. Use one traceability row per requirement and test relationship and execution result. Many-to-many coverage may require multiple rows. Leave uncovered requirements visible with an empty test reference and blocking explanation. Use only verified remote IDs. Preserve the distinction between `not-run`, `blocked`, `failed`, `passed`, and `skipped`.

## Validation and limits

Before proposing GitHub delivery or using separate Xray batch routes, verify resolved requirements, implementation and associated developer tests, accepted review, persisted and executed Playwright tests, passing regression checks, completed mappings, and failure analysis. The chat-approved `qa xray` route has its own accepted-design-review gate for Manual Test definitions and same-Story links. A `published` feature stage can record that publication while development and execution remain pending.

Use appropriate quality commands for the approved scope. Application checks include lint, formatting, application and test type checking, application tests, and build. Run `npm run test:framework` and `npm run typecheck:tools` for framework validation. Record actual commands, exit codes, counts, failures, environment limits, and evidence paths. A skipped, blocked, or unrun check cannot satisfy a passing gate. Browser inspection does not substitute for persisted and executed Playwright specs.

If an external operation is declined, unsupported, or blocked, retain the local-ready report when supported by local evidence and leave affected downstream stages pending. A clean checkout can run offline tests with synthetic evidence. Live routes that depend on authorized connectors, durable identity records, or operation journals stop when the required evidence or capability is unavailable.

## Historical references

| Phase                                        | Scope and original restriction                                                                                                                                                                                                                                                          |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Phase 2B                                     | Introduced repository instructions and skills. The [validation record](validation.md) covers that delivery. This phase did not authorize feature artifacts, Task Management CRUD, or external stages.                                                                                   |
| Phase 3 planning                             | Required explicit Task Management scope before coding. The checklist covered ownership and access, persistence, field validation, completion and deletion semantics, and acceptance criteria. KAN-25 subsequently implemented local Task Management.                                    |
| [Phase 5D](phase5d-framework.md)             | Added local coordination, normalization, identity mapping, mock-tested Xray planning, and fail-closed approvals. The original phase kept remote writes disabled.                                                                                                                        |
| [Phase 5E-B](xray-read-only-adapter.md)      | Added bounded read-only Xray transport with external credential references, in-memory authentication, fixed reads, and bounded pagination. It required a separately confirmed credential source and tenant for live access and enabled no publication.                                  |
| [Phase 5E-C1](xray-publication-readiness.md) | Added durable identity binding, explicit Reporter fields, inert Generic proposals, trusted approval-consumption interfaces, and journal duplicate and recovery checks. The selected proposal remained blocked pending Reporter confirmation. This phase enabled no Generic publication. |

See the [current approval policy](approval-policy.md) for supported publication routes and their independent gates, and the [project README](../../README.md) for setup, website behavior, API, security, privacy, and quality commands.
