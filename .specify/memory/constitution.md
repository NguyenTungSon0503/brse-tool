<!--
Sync Impact Report (temporary; remove before committing)

Version change: 1.0.0 → 1.0.1 (PATCH: backend wording clarified)
Previous: unfilled template → 1.0.0 (first adoption)
Sources: docs/prd/PRD.md, CLAUDE.md, frontend/README.md, frontend/package.json

Modified principles: none (all new)
- I. Confidential Data Stays Protected (NON-NEGOTIABLE)
- II. Keyboard-First, Uninterrupted Flow
- III. Performance Budgets Are Requirements
- IV. Trustworthy Language Output
- V. Acceptance Criteria Are Proven by Tests

Added sections: Technology & Platform Constraints; Development Workflow & Quality Gates; Governance
Removed sections: none

Rules that go beyond the PRD (confirm or strike):
- I: logs, including the local metrics log, contain no user text or API keys.
- IV: model output cannot be assumed to honor the glossary, so the app verifies it.
- V: automated tests for acceptance criteria and a regression test for each bug fix.
  The PRD sets no testing policy. Test-first order is not mandated.
- Workflow: an ADR in docs/adr/ for decisions that are costly to reverse.
- Governance: no recorded exceptions to the MUST rules in Principle I.

Desktop backend: Wails 3 with Go, confirmed by the project owner.

Follow-up TODOs: no placeholders deferred. Open PRD questions are listed under
Technology & Platform Constraints.
-->

# BrSE Toolkit Constitution

## Core Principles

### I. Confidential Data Stays Protected (NON-NEGOTIABLE)

- API keys MUST be stored in the operating system keychain. They MUST NOT be written in plain
  text to any file, setting, browser storage, or log.
- Glossaries, dictionaries, history, settings, and metrics MUST be stored only on the local
  machine. The app MUST NOT include telemetry or cloud sync.
- The only user content allowed to leave the machine is what an LLM request needs, sent to the
  provider the user configured. Only glossary entries that match the input text may be included.
- Logs, including the local metrics log, MUST NOT contain user text or API keys.
- A quickly toggled "do not save history" mode MUST exist. While it is on, input and output
  MUST NOT be persisted.
- Emails, phone numbers, and strings resembling API keys SHOULD be masked before they are sent
  to an LLM.
- Real project data MUST NOT be used until the user has confirmed that company and client
  policy (including NDAs) allows it. Tests and fixtures MUST use synthetic data.

**Rationale**: Japanese client contracts often forbid sending project information to external
services. A leak is a high-severity risk that cannot be undone.

### II. Keyboard-First, Uninterrupted Flow

- Every launcher action MUST be possible with the keyboard alone, and each task MUST take at
  most 3 key presses, not counting typed text.
- The window MUST close once a result is pasted, returning focus to the previous app. `Esc`
  MUST close the window.
- Global hotkeys MUST be user-configurable.
- If auto-paste fails or lacks OS permission, the app MUST fall back to copying and say so.
- Integration with chat and mail apps MUST go through the clipboard, not their APIs.
- Each flow MUST handle the states that apply to it: empty clipboard, non-text clipboard,
  offline, API error or exhausted quota, input too long, and streaming. API errors MUST state
  the cause and offer retry or a model change.

**Rationale**: The product is worthwhile only if it is faster and less disruptive than switching
to a browser. The target is under 10 seconds from hotkey to paste.

### III. Performance Budgets Are Requirements

| Measure | Budget |
| --- | --- |
| Hotkey press to open launcher | < 150 ms |
| First LLM result token | < 1.5 s (p90) |
| Fuzzy search per keystroke, 7,000 entries | < 30 ms |
| Memory while in the background | < 120 MB |
| Installer size | < 30 MB |

- LLM results MUST stream.
- Dictionary search MUST use an in-memory index, updated when entries or the active project
  change. It MUST NOT query the database on each keystroke.
- Source language detection MUST run locally, without an LLM call.
- A change that can affect a budget MUST be measured against it. A release MUST NOT ship with
  an exceeded budget unless the exception is recorded as described in Governance.

**Rationale**: Latency removes the advantage over existing browser tools.

### IV. Trustworthy Language Output

- Glossary terms MUST appear correctly in 100% of translations, and "do not translate" terms
  MUST stay unchanged. A prompt instruction alone is not proof: the app MUST check the output
  and MUST NOT present a violation as a correct result.
- A project glossary entry MUST override the shared dictionary entry for the same term, both in
  prompts and in search results.
- Translation MUST preserve line breaks, bullets, code blocks, and URLs.
- Each rewrite option MUST include a one-line Vietnamese back-translation.
- Output MUST follow the selected context and politeness level (尊敬語/謙譲語, 丁寧語, casual).
- The app MUST NOT send a message for the user. It only copies or pastes, so the user can
  review before sending.

**Rationale**: A fluent but wrong sentence, a wrong term, or the wrong keigo level can damage a
client relationship, and the user may not notice it under time pressure.

### V. Acceptance Criteria Are Proven by Tests

- Every acceptance criterion in a feature spec MUST have an automated test, or a written manual
  check when it depends on OS behavior such as global hotkeys, keychain, or auto-paste.
- Deterministic logic (search normalization and ranking, language detection, glossary matching
  and precedence, CSV import and export, masking, input limits) MUST have unit tests.
- Every bug fix to such logic MUST add a test that fails without the fix.
- Automated tests MUST NOT call a live LLM provider.
- Tests and type checking MUST pass before a change is considered done.

**Rationale**: One person builds this part-time. Automated checks protect behavior that would
otherwise break unnoticed.

## Technology & Platform Constraints

- **Platforms**: macOS 13+ and Windows 10+ MUST be supported. Linux support is undecided.
- **Frontend**: React, TypeScript (strict), Vite, Tailwind CSS, and shadcn/ui, in `frontend/`.
- **Desktop backend**: Wails 3 with Go.
- **Package manager**: bun only in `frontend/`, with `bun.lock` as the only lockfile. Tests run
  with `bun run test` (Vitest), not `bun test`.
- **LLM access**: All calls MUST go through a provider abstraction, and the model MUST be
  changeable in settings. Local LLMs are out of scope for the MVP. A chosen provider SHOULD
  commit to not training on API data.
- **Cost**: The app MUST support a monthly API spending limit and warn at 80% of it.
- **Open questions**: primary provider and models for translation and rewriting; company
  permission to use a cloud LLM with project data; Linux support; open-sourcing the app.

## Development Workflow & Quality Gates

- `docs/prd/PRD.md` is the source of product scope. Feature specs MUST trace to its feature or
  user story IDs. A change in scope MUST be made in the PRD as well.
- v0.1 contains only F-01 to F-05 and F-14. v0.2 work MUST NOT start until, after 2 weeks of
  real use, translating or rewriting takes under 10 seconds from hotkey to paste, and at least
  80% of results are usable without edits as rated by the user.
- MVP non-goals MUST NOT be built: multi-user features, cloud sync, team glossary sharing,
  large document translation, direct Slack or Teams API integration, and local LLMs.
- Prefer the simplest design that meets the current spec. Added complexity MUST be justified in
  the plan's Complexity Tracking table.
- Decisions that are costly to reverse SHOULD be recorded as an ADR in `docs/adr/`.
- Each plan MUST pass a Constitution Check against all five principles before research, and
  again after design.

## Governance

- This constitution takes precedence over other development practices in this repository. When
  it conflicts with a spec, plan, or task list, those documents MUST be corrected.
- **Amendments**: The project owner approves each amendment. An amendment MUST state its
  reason, update the version and amendment date, and note any needed changes to existing specs,
  plans, or code.
- **Versioning**: MAJOR for removing or incompatibly redefining a principle or governance rule;
  MINOR for a new principle or section or materially expanded guidance; PATCH for
  clarifications and wording.
- **Compliance review**: Each plan and each review before merge or release MUST check
  compliance.
- **Exceptions**: A deviation MUST be recorded in the plan with its reason, the rejected simpler
  alternative, and when it will be revisited. Principle I permits no exceptions to its MUST
  rules; changing them requires an amendment.

**Version**: 1.0.1 | **Ratified**: 2026-12-01 | **Last Amended**: 2026-12-01
