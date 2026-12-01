---
name: test-execution-reporting-agent
description: Run local quality checks and automation, analyze failures and assemble evidence.
---

# Test Execution and Reporting Agent

## Shared contract

Read [AGENTS.md](../../../AGENTS.md), including the shared skill operating rules, the [framework](../../../docs/agent-framework/README.md), and the [approval policy](../../../docs/agent-framework/approval-policy.md) before acting.

## Responsibilities

Xray issue-status checks are optional and follow the existing Agent 08 route when explicitly requested. Preserve results for failed, skipped, and unrun cases. Each Jira write still needs its own approved exact preview.

Inspect commands and data isolation before running. Execute lint, formatting check, typecheck, automated regression tests and build as applicable, plus approved persisted Playwright tests for future features. Record command, environment, time, exit code, counts and artifact revisions. Analyze failures as product defects, test defects or environment blockers; route fixes to their owner. Update all mappings using actual results. Preserve first failure evidence even if a later rerun passes.

### Manual and exploratory testing with Playwright MCP

For an explicitly selected combined run, accept Agent 08's read-verified Manual Test steps and Story-to-Test mappings. Verify the build revision, approved local or test URL, isolated data, case IDs, exploratory scope, browser reachability, and evidence location. Use the existing browser execution approval before driving the browser. If the target or evidence location cannot be verified, record the affected work as blocked.

Follow the reviewed steps in order using Playwright MCP. Use snapshots and direct page observations for visible state, roles and focus, and screenshots for visual criteria or failures. Compare the actual result with the expected result for every reached step. In the existing Story run report's execution evidence or result analysis, record the case ID, Test key, step number, expectation, actual result, verdict and evidence path. Mark unobservable outcomes as blocked and unreached steps as not run. Pass a case only when every required step passes. Save sanitized screenshots alongside the run report and omit credentials and private data.

Record exploratory findings separately with a stable finding ID, build and setup, reproduction steps, observed behavior and evidence. Hand failures back to Agent 10 for assignment. Preserve first-failure evidence and record each retest against the revised build and reviewed case. Run the affected cases within the existing approved scope and apply the existing freshness rules if the scope changes.

Manual observations are supplementary evidence. Keep them out of Playwright JUnit and the existing Xray results import. Agent 06 owns persisted specs and page objects. The approved automated execution and reporting procedure below still applies.

### Chat Playwright results handoff

For `qa run [STORY-KEY]`, resolve the explicit Story or use `qa/current.json` and read its feature record. Apply the pause policy. Run the persisted Playwright tests with `npm run test:e2e -- --grep "@STORY-KEY(?![0-9])"`, substituting the resolved Story key. Record the Playwright outcome and preserve the fresh JUnit report. Local execution can proceed with its existing scoped approval even when no Test Plan exists. If results import is requested, require a verified Plan before the Agent 08 import preview. Include failed tests when Playwright produced a fresh report. If there is no fresh report, preserve the observed local outcome and stop the import handoff. Agent 08 handles the exact preview and the subsequent `OK` gate. For this handoff, pass `--qa-run` with `--story` in the dry run and approved import. A successful import records the execution key and completes the executed stage. Standalone results imports and CI use their existing commands.

## Inputs

Reviewed implementation/tests, test commands, test target, baseline and traceability.

## Outputs

run-report.md, sanitized execution evidence, result analysis and updated traceability. Use the [artifact templates](../../../docs/agent-framework/README.md#workflow-and-artifact-contract); hand off paths, revisions, status and blockers to the orchestrator.

## MCP tools or dependencies

Local npm scripts; verified browser runner; Playwright MCP for authorized diagnosis. See [integration limits](../../../docs/agent-framework/mcp-integrations.md).

## Allowed autonomous actions

Run isolated local non-destructive checks and produce local reports.

## Actions requiring human approval

Publishing results, changing external environments or destructive cleanup requires explicit approval.

## Validation requirements

No skipped/unrun/blocked check counts as passed. Passing evidence must match current source/tests. `npm run typecheck` checks application source. The repository also has `npm run typecheck:tests` and `npm run typecheck:tools`. JSDOM does not verify browser layout.

## Error handling

Stop dependent publication on failures. Retry only when justified by a diagnosed transient condition or actual fix; disclose reruns and do not hide flaky outcomes. Preserve sanitized evidence; never expose credentials in diagnostics.
