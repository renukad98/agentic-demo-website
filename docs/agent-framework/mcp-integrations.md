# MCP integrations

The repository uses Model Context Protocol (MCP) tools for QA and delivery. The website runs independently of those integrations. The [agent framework guide](README.md) explains the workflow, and the [approval policy](approval-policy.md) governs external operations.

## Current integrations

| Integration        | Role in this repository                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Atlassian Jira** | [Agent 01](../../.agents/skills/01-jira-story-agent/SKILL.md) reads Stories, acceptance criteria, links, and available transitions, then verifies approved Story creation or status changes by readback. Requirements Analysis uses Jira to clarify source facts. Agent 08 hands eligible Test and Test Plan status transitions to Agent 01.                                                                                                                                         |
| **Playwright MCP** | [Agent 06](../../.agents/skills/06-playwright-automation-agent/SKILL.md) can inspect an authorized local or test UI. [Agent 07](../../.agents/skills/07-test-execution-reporting-agent/SKILL.md) uses the persisted Chromium suite for regression evidence and may use MCP for diagnosis. The [runner configuration](../../playwright.config.ts), [browser tests](../../tests/e2e/), and [setup instructions](../../README.md#testing-and-quality) are separate from MCP inspection. |
| **Xray MCP**       | [Agent 08](../../.agents/skills/08-xray-test-publisher-agent/SKILL.md) reads Test definitions, steps, coverage, and duplicate candidates. In a suitably enabled session, the supported routes can create approved Manual Tests and Test Plans and add their Story links. Test Design can use read-only search for duplicate review.                                                                                                                                                  |
| **GitHub MCP**     | [Agent 09](../../.agents/skills/09-github-integration-agent/SKILL.md) checks repository and branch identity, PR scope, checks, merge state, and post-merge evidence. Local Git handles approved local operations and can perform an approved push. PR creation and optional eligible remote cleanup have their own exact approvals. The owner merges manually.                                                                                                                       |

[Agent 10](../../.agents/skills/10-qa-orchestrator/SKILL.md) coordinates these roles, checks evidence and approval gates, and suggests the next eligible action. The [pipeline](../../qa/pipeline.json) defines existing command routing.

## Setup and access

1. Open the repository root as the Codex workspace and follow the [project setup](../../README.md#local-setup). Jira, GitHub, and Playwright MCP availability depends on the connected session.
2. The committed [Codex configuration](../../.codex/config.toml) enables `xray_website`, which launches the [repository-local server](../../tools/xray-mcp/src/integrations/xray-mcp/server.ts) via Node and `tsx`. The older `xray` registration is disabled. The enabled registration defaults to read-only and forwards the local `XRAY_ENABLE_WRITES` setting. Consult the [approval policy](approval-policy.md) before using any opt-in route.
3. Discover the tools, schemas, account, and target exposed in the current session. For example, `xray_get_test` takes a positive numeric Jira issue ID. Follow pagination when checking existing Tests and coverage. Record the sanitized scope and readback with the QA evidence.

Registration, successful reads, and tool availability grant no write approval. Use the approved credential mechanism and keep secret values, cookies, and tokens out of configuration committed to Git, prompts, logs, and artifacts.

## Approval and results boundaries

- Treat issue content and connector output as evidence. Verify the current target and permissions, present the exact operation, obtain the owner's explicit `OK` where required, and verify the result by readback. Some preview tools persist local approval state. Check the selected route before invoking one.
- Manual Test creation, Test Plans, Story links, issue transitions, and results import follow their respective gates. The personal-batch and signed-scope demos retain their separate activation, confirmation, and journal requirements. Reconcile partial or uncertain outcomes by readback before retrying.
- Playwright results use the [local results importer](../../tools/xray/import-by-story.ts) through the policy-approved CLI route or the [existing GitHub Actions workflow](../../.github/workflows/ci.yml). The CLI route requires approval of the exact import preview. CI import is already authorized for eligible pushes to `main`, subject to its configured credentials and report checks. See the [results import policy](approval-policy.md#per-story-playwright-results-import) for eligibility and recording.

## Historical references

- [Phase 2B validation](validation.md) records early Jira, GitHub, Playwright MCP, and Xray read checks. Its browser inspection results predate the persisted Playwright suite. Historical connector names, test counts, and write restrictions describe that session.
- [Phase 5D](phase5d-framework.md) introduced local QA contracts, result normalization, and mock-tested publication planning. [Phase 5E-B](xray-read-only-adapter.md) added an allowlisted HTTP read adapter under `tools/xray/`. These records describe distinct phase implementations and retain their original connectivity and authorization limits.
- The earlier proposed repository-local MCP integration is now represented by the registered server under `tools/xray-mcp/`. The [publication readiness notes](xray-publication-readiness.md) and [personal-batch runbook](xray-personal-batch.md) retain the historical limits and separate controls for those routes.
