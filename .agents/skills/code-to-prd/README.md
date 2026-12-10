# code-to-prd

> Reverse-engineer any frontend codebase into a complete, detailed Product Requirements Document (PRD).

**One command. Full PRD. Every field, every interaction, every API.**

```
claude "generate PRD for this project"
```

## What It Does

`code-to-prd` is a Claude Code skill that reads your frontend codebase and produces a comprehensive PRD — written in plain language that product managers can read, yet detailed enough for engineers or AI agents to fully reconstruct every page.

### Output Structure

```
prd/
├── README.md                    # System overview
├── pages/
│   ├── 01-user-management.md    # One file per page
│   ├── 02-order-list.md
│   └── ...
└── appendix/
    ├── enum-dictionary.md       # All status codes & enums
    ├── page-relations.md        # Navigation & data flow map
    └── api-inventory.md         # Complete API requirements
```

### What Each Page Document Contains

| Section | Description |
|---------|-------------|
| **Page Overview** | What this page does, who uses it, when |
| **Layout** | Region breakdown (search area, table, detail panel, etc.) |
| **Field Inventory** | Every field with type, validation, enums, defaults |
| **Interaction Logic** | Every user action → system response, step by step |
| **API Dependencies** | Real APIs listed; mock data → full API requirement docs with request/response schemas |
| **Page Relations** | Navigation links, shared data, parameter passing |

## Real-World Example

We ran `code-to-prd` on a **16-page enterprise talent evaluation platform** (React + TypeScript + Ant Design). Here's what it produced:

| Metric | Result |
|--------|--------|
| PRD files generated | 18 |
| Total lines | 12,345 |
| Pages documented | 14 |
| API interfaces defined | 183 |
| Enum definitions extracted | 65 (280+ values) |
| Page relationships mapped | 30+ |

The full example output is in the [`example/`](./example/) directory.

## Installation

### Claude Code

```bash
claude install-skill code-to-prd.skill
```

Or manually copy `SKILL.md` to your Claude Code skills directory:

```bash
mkdir -p ~/.claude/skills/code-to-prd
cp SKILL.md ~/.claude/skills/code-to-prd/
```

### Claude.ai Projects

Copy the contents of `SKILL.md` into your Claude.ai Project Instructions.

## Usage

Navigate to your frontend project directory, then:

```bash
# Basic usage
claude "analyze this codebase and generate a PRD"

# Specify output language
claude "generate PRD for this project in English"

# Target specific pages
claude "generate PRD for the user management module"
```

The skill triggers automatically when you mention: PRD, product requirements, reverse-engineer requirements, code to documentation, page logic analysis, field and interaction documentation.

## Features

- **Framework agnostic** — Works with React, Vue, Angular, Svelte, Next.js, Nuxt, etc.
- **Smart API detection** — Distinguishes real API calls from mock data; generates API requirement docs for unimplemented endpoints
- **Enum extraction** — Finds and catalogs every status code, type mapping, and constant
- **Interaction coverage** — Documents page load, search, CRUD, modals, drawers, form validation, conditional logic, permission controls
- **i18n aware** — Extracts field names from internationalization files when available
- **Page relationship mapping** — Tracks navigation flows, shared state, and parameter passing between pages

## How It Works

The skill operates in 3 phases:

1. **Global Scan** — Identify project structure, routes, shared state, enums, API config
2. **Page-by-Page Analysis** — Deep dive into each page: fields, interactions, APIs, relationships
3. **Document Generation** — Output structured Markdown files following consistent templates

## Who Is This For

- **Product Managers** — Understand what a system does without reading code
- **Engineers** — Reconstruct pages from documentation; onboard to unfamiliar codebases
- **AI Agents** — Use PRD output as input for code generation, testing, or migration
- **QA Teams** — Get complete field and interaction specs for test case design
- **Technical Writers** — Auto-generate first drafts of product documentation

## Contributing

Issues and PRs welcome. If you run `code-to-prd` on a project and find gaps, please share feedback.

## License

MIT
