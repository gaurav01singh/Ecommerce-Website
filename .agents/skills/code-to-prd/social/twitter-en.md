# Twitter/X Thread (English)

## Tweet 1 (Main)

I built a Claude Code skill that reverse-engineers any frontend codebase into a full PRD.

One command → 12,345 lines of product documentation.

Every field. Every interaction. Every API spec.

Open source: github.com/lihanglogan/code-to-prd

🧵 Here's what it actually produces:

## Tweet 2

For a 16-page enterprise app (React + TypeScript + Ant Design), it generated:

- 18 Markdown files
- 183 API interface requirement docs
- 65 enum definitions (280+ values)
- 30+ page relationship mappings

All from reading the source code. Zero manual input.

## Tweet 3

The killer feature: it detects mock data vs real APIs.

When it finds setTimeout() faking API calls or hardcoded arrays, it doesn't just note "mock data" — it reverse-engineers what the API SHOULD look like:

- Request method & path
- Input parameters (with types)
- Response schema
- Business logic description

## Tweet 4

Who is this for?

→ PMs who inherit a codebase with no docs
→ Engineers onboarding to unfamiliar projects
→ AI agents that need structured input for code generation
→ QA teams designing test cases from specs
→ Anyone doing a system migration

## Tweet 5

Install in Claude Code:

```
claude install-skill code-to-prd.skill
```

Then just:

```
claude "generate PRD for this project"
```

Works with React, Vue, Angular, Svelte, Next.js — any frontend framework.

MIT licensed. PRs welcome.

github.com/lihanglogan/code-to-prd
