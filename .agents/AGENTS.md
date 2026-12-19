# Sataban Reporter

## Project Overview

Sataban Reporter is an automation system for collecting, processing, and summarizing financial data from shops and cafés.
The system uses web automation to retrieve financial reports, processes XLSX files, and prepares consolidated financial data for reporting.

---

## Project Structure

```text
sataban-reporter/
├── .agents/
│   └── skills/
│       ├── playwright-cli/
│       │   ├── SKILL.md
│       │   └── references/
│       └── unslop/
│           ├── agents/
│           ├── references/
│           │   └── refs/
│           └── scripts/
│
└── automation/
    ├── src/
    │   ├── config/
    │   │   ├── 24-pos.json
    │   │   └── gpos.json
    │   ├── excel/
    │   ├── services/
    │   ├── sheets/
    │   │   └── handlers/
    │   ├── utils/
    │   └── website/
    │       ├── 24-pos/
    │       └── gpos/
    ├── temp/
    ├── tests/
    └── CONTEXT.md
```

---

### Directory Responsibilities

| Directory | Responsibility |
|---|---|
| `.agents/skills/` | AI development instructions and reusable skills. |
| `src/config/` | Application configuration. |
| `src/excel/` | XLSX reading, processing, and formatting. |
| `src/services/` | Coordinate application workflows. |
| `src/sheets/` | Google Sheets integration. |
| `src/sheets/handlers/` | Handle individual spreadsheet operations. |
| `src/utils/` | Shared utility functions. |
| `src/website/24-pos/` | 24-POS automation. |
| `src/website/gpos/` | GPOS automation. |
| `temp/` | Temporary downloaded files. |
| `tests/` | Automated tests. |

---

## Navigation

Use this table to locate the relevant project instructions before starting a task.

| Task | Instructions |
|---|---|
| Build or update the application | `automation/CONTEXT.md` |

## Tools and Skills

Use the following skills when relevant:

- **Playwright CLI:** `.agents/skills/playwright-cli/SKILL.md`
- **Unslop:** `.agents/skills/unslop/`

Read the relevant skill instructions before using them.

---

## Workflow

Follow this workflow for every development task:

1. **Read Context**
   - Read `automation/CONTEXT.md` before making changes.
   - Follow its architecture, conventions, and implementation guidelines.
   - Read additional references or skills when relevant.

2. **Clarify Requirements**
   - Understand the requested changes and expected results.
   - Identify missing or ambiguous requirements.
   - Ask questions only when essential information is unavailable.
   - Do not ask for information already provided in the project or conversation.

3. **Plan**
   - Identify the files and modules that need to be created or modified.
   - Define the implementation steps.
   - Consider dependencies and potential impacts on existing functionality.
   - Present the plan before implementation.

4. **Implement**
   - Execute the agreed implementation plan.
   - Follow the existing project architecture and coding conventions.
   - Reuse existing utilities and modules where appropriate.
   - Avoid unnecessary changes or introducing duplicate functionality.

5. **Verify**
   - Run relevant tests and validate the implementation.
   - Fix issues introduced by the changes.
   - Report completed work and any remaining limitations.

---

## Rules

1. **No Code Comments:** Do not include comments in generated or modified code. This includes inline comments, block comments, and JSDoc.
2. **Preserve Architecture:** Follow the existing project structure. Do not introduce unnecessary folders or reorganize existing modules without a clear reason.
3. **Avoid Duplication:** Reuse existing functions and utilities instead of creating duplicate implementations.
4. **Configuration:** Keep environment-specific settings and credentials in configuration files or environment variables. Never hardcode sensitive credentials.
5. **Error Handling:** Handle errors appropriately and avoid silently swallowing exceptions.
6. **Minimal Changes:** Modify only what is necessary to complete the requested task.
7. **Accuracy:** Never assume that an implementation, test, or operation succeeded without verifying its result.