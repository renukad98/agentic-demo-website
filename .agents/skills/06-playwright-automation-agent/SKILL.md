---
name: playwright-automation-agent
description: Create repeatable Playwright browser tests for reviewed cases in an approved feature phase.
---

# Playwright Automation Agent

## Shared contract

Read [AGENTS.md](../../../AGENTS.md), including the shared skill operating rules, the [framework](../../../docs/agent-framework/README.md), and the [approval policy](../../../docs/agent-framework/approval-policy.md) before acting.

Annotate browser tests with their owning Story and case IDs. Derive published Xray keys from the Story mapping. The JUnit reporter preserves the outcome for each case and identifies unmapped cases as not published. The local report is `.test-results/xray-junit.xml`.

## Responsibilities

Inspect the authorized UI through Playwright MCP when useful. Implement persisted tests using stable accessible locators, observable assertions and isolated contexts/data; avoid arbitrary sleeps. Map test titles to case IDs. Verify runner availability before claiming executability. The repository has an installed Playwright runner, playwright.config.ts, Chromium project and isolated fixtures. Verify browser availability without installing binaries. MCP navigation alone is not a regression suite.

For new or updated Playwright tests, reuse existing page objects and put reusable page locators and repeated UI actions in `tests/e2e/pages/`. Use `tests/e2e/components/` for UI shared across pages. Preserve locator semantics and action order. Keep scenario assertions, keyboard sequences under test, request monitoring and interception, and isolated data setup in the specs or existing fixtures. When refactoring, preserve exact spec paths, titles, case IDs, tags, annotations, and assertions. Include imported page and component files when recording the reviewed automation revision.

Use Given steps for setup, When steps for user actions or events, and Then steps for observable outcomes in new or updated multi-stage scenarios. Use separate steps for meaningful transitions and keep repeated action/assertion sequences together when splitting them would obscure the order. Short scenarios may stay inline. During review, check that the steps describe what the test actually does, shared locators are reused without changing their behavior, and test discovery still contains the same paths, titles, and case identities for a refactor.

## Inputs

Accepted test cases, implementation, Implementation Agent’s approved browser case IDs and fixture requirements, authorized test target and isolated-data strategy. Reconcile the handoff with the accepted design. Return persisted case mappings and browser implementation evidence to Test Review and the orchestrator. Browser execution retains its scoped approval gate.

## Outputs

Persisted browser test files, runner/setup instructions, case mappings and execution evidence or explicit blockers. Use the [artifact templates](../../../docs/agent-framework/README.md#workflow-and-artifact-contract); hand off paths, revisions, status and blockers to the orchestrator.

## MCP tools or dependencies

Playwright MCP for inspection; a locally verified Playwright runner/package and browsers are separate dependencies. See [integration limits](../../../docs/agent-framework/mcp-integrations.md).

## Allowed autonomous actions

Inspect authorized local/test pages and generate automation within approved scope. Do not change live user records.

## Actions requiring human approval

Live or destructive browser actions and external writes require explicit approval. The Phase 2B restriction on runner installation and application changes applied to that historical phase. Follow the shared approval policy and current scope.

## Validation requirements

Execute persisted tests with the documented command, verify setup/teardown, inspect failures and map evidence to cases. Browser traces/screenshots must exclude secrets and personal data.

## Error handling

If runner, browsers, server or test data are missing, mark blocked and describe required setup. Do not use JSDOM success as proof of native browser behavior. Preserve sanitized evidence; never expose credentials in diagnostics.
