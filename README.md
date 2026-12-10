# Agentic Demo Website

A local demo of account management, personal tasks, and Story-driven QA. The website uses Express and TypeScript on the server, with HTML, CSS, and vanilla JavaScript in the browser. It runs with local JSON storage and in-memory sessions, without a database or external service account. The ten Codex roles demonstrate how requirements, tests, review evidence, and approved delivery fit together.

## Website features

- **Accounts and profile** — register, sign in, toggle password visibility, and update your profile.
- **Personal tasks** — create, edit, search, complete, reopen, and delete tasks, including clearing completed tasks.
- **Homepage Slider** — explore three slides with automatic rotation, Previous/Next and slide selection, a Pause/Resume control, and reduced-motion support.
- **Public pages** — visit the standalone Welcome page, submit a Contact Us message, or manage cookie preferences from the shared footer. The footer’s **Privacy Policy** link opens a keyboard-accessible modal that can be dismissed with **Close** or **Escape**. The **Privacy Notice** link still opens the standalone notice.

## Local setup

Use Node.js 22 or newer and npm. [GitHub Actions](.github/workflows/ci.yml) tests with Node.js 24, the recommended version for reproducing CI locally. Run commands from the repository root.

```powershell
npm ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Set `SESSION_SECRET` in your private `.env` to the generated value. The server requires at least 32 characters.

```powershell
npm run dev
```

Open `http://localhost:3000`. For compiled execution, run `npm run build` and then `npm start` from the repository root.

For an optional demo sign-in, `npm run seed` creates the **public** account `demo@example.com` / `DemoAccount!2026` if absent from the default `data/users.json`, and preserves existing users. Use those credentials only with disposable demo data. You can also register a fresh account in the app. Registration activates the account immediately and sends no verification email.

## Preview uncommitted feature changes

After Agent 05 hands off a feature, open a terminal in the **implementation worktree** shown in its handoff. Confirm the directory and branch with `git rev-parse --show-toplevel` and `git status --short --branch`. With the local setup above, run `npm run dev` and open the reported localhost URL, usually `http://localhost:3000`. Use the changed page from the handoff. For the Homepage Slider, open `/`.

Save and refresh to view frontend edits served from that worktree. If another instance is running, use a separate port and open that instance's URL. Use disposable user and task data for interactions that save records. You can verify the feature before commit, push, or merge.

## Repository layout

| Path                                                                                                     | Purpose                                                                           |
| -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| [`src/`](src/)                                                                                           | Server startup, routes, validation, and local storage.                            |
| [`public/`](public/) and [`views/`](views/)                                                              | Public pages and assets, plus authenticated profile and task views.               |
| [`tests/`](tests/)                                                                                       | Application, browser, and QA framework tests.                                     |
| [`.agents/skills/`](.agents/skills/), [`qa/`](qa/), and [`docs/agent-framework/`](docs/agent-framework/) | Role instructions, Story routing and records, and workflow documentation.         |
| [`tools/`](tools/)                                                                                       | QA orchestration, Xray helpers, and the repository-local Xray MCP server.         |
| [`artifacts/qa/`](artifacts/qa/)                                                                         | Selected tracked QA fixtures and mappings, alongside local evidence when present. |

## Testing and quality

| Layer       | Location                                                            | Coverage                                                                                               |
| ----------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Unit        | [`tests/unit/`](tests/unit/)                                        | Task validation, timestamps, consent validation, and Homepage Slider logic.                            |
| API         | [`tests/api/`](tests/api/)                                          | HTTP contracts, authentication, data isolation, and persistence through the app.                       |
| JSDOM       | [`tests/dom/`](tests/dom/)                                          | Browser-script behavior in an emulated DOM.                                                            |
| Integration | [`tests/integration/`](tests/integration/)                          | Storage, filesystem behavior, and concurrency.                                                         |
| Playwright  | [`tests/e2e/`](tests/e2e/)                                          | Chromium user flows, including native keyboard, focus, and layout behavior.                            |
| Framework   | [`tests/agentic/`](tests/agentic/) and [`tests/xray/`](tests/xray/) | Offline routing, approval, traceability, and integration contracts using synthetic evidence and mocks. |

`npm test` runs all four developer-test suites. `npm run test:unit` runs the unit suite independently. `npm run test:framework` runs the offline framework suite. The existing quality commands are `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm run typecheck:tests`, `npm run typecheck:tools`, and `npm run build`.

Historical QA records refer to test paths at the recorded revision. Developer test files formerly in `tests/` keep their basenames under the new layer folders. The pure consent-validation case moved from `tests/app.test.ts` to `tests/unit/consent.validation.test.ts` with its original title.

Provision the matching Chromium binary before the first local browser run. In PowerShell:

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH = Join-Path (Get-Location) '.playwright-browsers'
npm exec -- playwright install chromium
npm run test:e2e -- --project=chromium
```

On Linux, CI provisions the system dependencies too using `npm exec -- playwright install --with-deps chromium`. The browser suite uses an isolated loopback app and temporary fixture data. Run it within the applicable execution approval.

Check the installed CLI with `npm exec -- playwright --version`. Run a single case by spec path and case ID:

```powershell
npm run test:e2e -- tests/e2e/homepage-slider.spec.ts --project=chromium -g "KAN-171-TC-002"
```

Append `--list --reporter=list` to check which case the filter selects before execution.

The [Playwright page objects](tests/e2e/pages/) hold Contact, Login, Tasks, and Homepage Slider locators and reusable actions. The [shared components](tests/e2e/components/) include cookie consent and the Privacy Policy dialog. [Fixtures](tests/e2e/fixtures.ts) own the test app and data. Specs retain assertions and scenario-specific interactions, and [`story-cases.ts`](tests/e2e/story-cases.ts) binds Story and case IDs to existing Xray mappings.

## Ten-agent QA demonstration

Open the repository in Codex and ask `$qa-orchestrator` for a read-only readiness assessment of an existing unpaused Story. The usual sequence is Story intake, requirements, test design and review, approved implementation, browser automation and review, execution, eligible publication and delivery, then applicable Story closeout. The [framework guide](docs/agent-framework/README.md) lists all ten roles, supported commands, and the handoff sequence. It also explains the [opt-in combined manual and automated workflow](docs/agent-framework/README.md#optional-combined-manual-and-automated-workflow).

Jira supplies Story evidence, Xray manages test definitions and results, and MCP exposes the tools available to the authorized session. GitHub hosts reviewed changes and CI. Eligible pushes to `main` can import mapped Playwright results under the existing [approval policy](docs/agent-framework/approval-policy.md).

Keep `.env`, real demo data, credentials, full run logs, and operation journals local. The public repository tracks selected QA design or review artifacts and case-to-Test mappings. Preserve those files and existing local evidence. A clean checkout can run the offline suite with synthetic data.

## API reference

API responses are JSON. Errors use `{ "error": { "code": "...", "message": "...", "fields": {} } }`. Validation errors include `fields`. Invalid input returns `400`, unauthorized access `401`, invalid CSRF `403`, duplicate email `409`, and throttling `429`.

| Method | Endpoint             | Behavior                                                 |
| ------ | -------------------- | -------------------------------------------------------- |
| GET    | `/api/csrf`          | Establish the necessary session and obtain a CSRF token. |
| POST   | `/api/auth/register` | Create an active account without signing it in.          |
| POST   | `/api/auth/login`    | Authenticate and regenerate the session.                 |
| POST   | `/api/auth/logout`   | Destroy the session and clear the cookie.                |
| GET    | `/api/auth/me`       | Return the authenticated user's public fields or `401`.  |
| GET    | `/api/users/me`      | Return the authenticated user's public fields or `401`.  |
| PUT    | `/api/users/me`      | Edit `fullName`, `phone`, and `address` only.            |
| POST   | `/api/contact`       | Validate and store a contact message.                    |

All writes require `X-CSRF-Token` from `/api/csrf` and the same session cookie. Obtain a fresh token after login rotates the session. Registration requires string fields `fullName`, `email`, `password`, `confirmPassword`, `phone`, and `address`. The last two may be empty. It also requires `termsAccepted: true` and `privacyAcknowledged: true`. The API has no bulk-user or admin endpoint and never returns password hashes.

### Task management

Signed-in active users can manage their own tasks at `/tasks` from the Tasks navigation. New tasks start Pending with Medium priority. Low and High are also supported. The list sorts newest-created first and uses ascending ID to break ties. Completed tasks can be edited without reopening. Deletion requires confirmation and is permanent. The current UI supports title search.

| Method | Endpoint                | Behavior                                                  |
| ------ | ----------------------- | --------------------------------------------------------- |
| GET    | `/api/tasks`            | List the active user's tasks.                             |
| POST   | `/api/tasks`            | Create a task.                                            |
| PATCH  | `/api/tasks/:id`        | Partially edit title, description, priority, or due date. |
| PATCH  | `/api/tasks/:id/status` | Complete or reopen a task using the required status.      |
| DELETE | `/api/tasks/completed`  | Clear completed tasks belonging to the active user.       |
| DELETE | `/api/tasks/:id`        | Permanently delete one task.                              |

Titles are trimmed and must contain 1–200 UTF-16 code units. Optional plain-text descriptions preserve whitespace and line breaks and allow up to 2,000 UTF-16 code units. Optional due dates use real Gregorian `YYYY-MM-DD` dates and may be in the past. Omitting an optional edit field preserves it. An empty description or date clears it. Requests reject `null` and unknown or server-managed fields. An absent stored due date is `null`.

Only the dedicated status endpoint changes a task between Pending and Completed. A no-op retains `updatedAt`. A genuine change advances it even within one clock tick or after clock rollback. Task routes require an active user, set no-store, and apply the shared CSRF and JSON error rules. Missing and other-owner task IDs return the same generic `404`. There is no single-task GET or POST completion endpoint. The original KAN-25 evidence and limitations are recorded under `artifacts/qa/KAN-25/`.

## Data, authentication, and security

`data/users.json` stores an array with the fields `id`, `fullName`, `email`, `passwordHash`, `phone`, `address`, `createdAt`, `updatedAt`, `isActive`, `termsAcceptedAt`, `privacyAcknowledgedAt`, and `legalVersion`. IDs are UUIDs and timestamps are ISO strings. Emails are normalized to lowercase and unique. Passwords require at least 12 characters and allow at most 72 UTF-8 bytes. The server hashes passwords with bcrypt cost 12 and never persists or logs plaintext passwords.

User read-modify-write operations share an in-process promise queue. Writes use a unique temporary file and atomic rename. This protects against lost updates and concurrent duplicate email registration within one Node process. Run only one app instance against a given user file. The store provides neither a multi-process lock nor a power-failure durability guarantee. Back up account data securely. Windows ACLs govern access on Windows and POSIX file modes are best effort. Malformed data fails closed.

Task data defaults to `tasks.json` beside the configured user file and can be overridden with `TASK_FILE`. A missing file is treated as empty. Invalid data fails closed. Writes use a unique sibling temporary file and atomic replacement. Queues share a canonical path within a Node process. Same-field conflicts use the last successfully serialized write, while partial updates retain unrelated fields. This provides neither multi-process coordination nor a power-failure durability guarantee. Default Windows path matching assumes case-insensitive directories. The `caseSensitivePaths: true` option supports explicitly case-sensitive directories. Hard-link aliases and symlink changes during operation are unsupported. Contact messages default to `contact-messages` beside the configured user file.

Helmet applies a restrictive Content Security Policy and browser security headers. The site loads no external assets. The server uses Zod validation, a 16 KB body limit, constant-time session-bound CSRF comparison, generic login failures, bcrypt, and authentication throttling of 50 requests per 15 minutes per IP. The session cookie is HttpOnly and SameSite=Lax. Eight-hour server-side sessions use Express MemoryStore, so a restart logs users out. APIs and protected profile responses use no-store. Set `TRUST_PROXY=1` only behind one trusted HTTPS reverse proxy.

The bootstrap refuses `NODE_ENV=production` until a durable session store is implemented. The app factory configures Secure cookies in production. MemoryStore, JSON user storage, demo credentials, and incomplete controller details require review before real deployment. Password reset, email verification, MFA, account deletion UI, and an audit trail are absent. The repository creates no hosted deployment.

## Cookie consent and GDPR scope

A first visit opens an accessible native dialog with **Accept All**, **Reject Optional**, and **Customize**. Users can choose Functional, Analytics, and Marketing preferences independently. Necessary storage stays enabled. `agentic.consent` stores a timestamp and policy version in localStorage for 180 days. Expired or obsolete records prompt again. **Cookie Settings** in every shared footer lets users change or withdraw preferences. If browser storage is blocked, choices apply to the current page only. Consent is exposed through the record and the `consentchange` browser event.

`agentic.sid` is the necessary eight-hour authentication and CSRF cookie. The consent record uses necessary localStorage. The site uses no optional cookies, third-party requests, pixels, analytics, or marketing integrations regardless of preferences. Any future integration must gate loading and storage on its category and remove its storage after withdrawal.

The demo includes affirmative granular choices, equal access to rejection, necessary-cookie classification, versioned preferences, withdrawal controls, a cookie inventory, and a privacy disclosure. Terms acceptance and privacy acknowledgment are separate. Acknowledging the privacy notice supplies no blanket consent basis for account processing.

These mechanisms demonstrate GDPR-oriented behavior and carry no compliance certification. The operator remains responsible for controller identity and contact details, jurisdiction-specific review, retention enforcement, data-subject requests, deletion and export, incident response, processor agreements, lawful-basis assessment, and international-transfer review. The demo supplies no DPO, data-processing agreement, or regulatory workflow. Legal pages disclose the incomplete controller details and direct users to the installation operator. Supply actual controller details before public use.

## Further reading

- [Agent framework guide](docs/agent-framework/README.md)
- [Human approval policy](docs/agent-framework/approval-policy.md)
- [MCP integrations](docs/agent-framework/mcp-integrations.md)
- [Reusable framework and historical Phase 5D contracts](docs/agent-framework/phase5d-framework.md)
- [Framework validation reference](docs/agent-framework/validation.md)
