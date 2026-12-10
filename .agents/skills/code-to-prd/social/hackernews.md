# Hacker News Post

## Title

Show HN: code-to-prd – Reverse-engineer frontend codebases into full PRDs with Claude Code

## Body

I built a Claude Code skill that reads any frontend codebase and produces a complete Product Requirements Document — detailed enough for an engineer to reconstruct every page.

Tested on a 16-page enterprise React app: it generated 18 markdown files, 12,345 lines total, covering 183 API specs, 65 enum definitions, and 30+ page relationships. Zero manual input.

The most useful feature: when it detects mock data (setTimeout, hardcoded arrays, Promise.resolve), it doesn't just flag it — it reverse-engineers what the real API should look like with full request/response schemas and business logic descriptions.

Output is structured markdown:
- System overview with module map
- Per-page docs: fields, interactions, validation, APIs, page relationships
- Appendices: enum dictionary, page relation graph, API inventory

Framework agnostic (React, Vue, Angular, Svelte, Next.js, etc).

GitHub: https://github.com/lihanglogan/code-to-prd

Use case: inheriting undocumented codebases, system migrations, onboarding, feeding structured context to AI code generators, QA spec generation.
