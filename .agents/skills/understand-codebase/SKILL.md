---
name: understand-codebase
description: >-
  Investigate and understand the JobPilot AI codebase, module dependencies, and architecture.
  Use when exploring system workflows, tracing service callers, or analyzing component interactions.
---

# Skill: Understand Codebase

Use this skill when investigating the JobPilot architecture, tracing call paths, or preparing an implementation plan.

## Exploration Strategy

1. **Graphify First:**
   Always start by querying the Graphify knowledge graph (`graphify-out/graph.json`) rather than broad recursive greps or reading large files:
   ```bash
   /home/ahmad10raza/.local/bin/graphify query "<feature or concept>"
   /home/ahmad10raza/.local/bin/graphify explain "<component_name>"
   /home/ahmad10raza/.local/bin/graphify path "<source_node>" "<target_node>"
   ```

2. **Consult Canonical Architecture References:**
   - [SYSTEM_OVERVIEW.md](file:///home/ahmad10raza/Documents/Mastering/JobPilot/engineering/architecture/SYSTEM_OVERVIEW.md): System topology and layer boundaries.
   - [MODULE_DEPENDENCIES.md](file:///home/ahmad10raza/Documents/Mastering/JobPilot/engineering/architecture/MODULE_DEPENDENCIES.md): Dependency map and call hierarchy.
   - [CRITICAL_MODULES.md](file:///home/ahmad10raza/Documents/Mastering/JobPilot/engineering/architecture/CRITICAL_MODULES.md): High-risk areas (concurrency, SQLite, automation).

3. **Targeted Inspection:**
   - Use `grep -n` with targeted regex to find specific function or class definitions.
   - Read only bounded line ranges (`StartLine`/`EndLine`) to protect token context.
   - Trace callers in `app/services/` and `platforms/` before forming conclusions.

4. **Identify Constraints:**
   - Check if the target area is in a protected subsystem (browser automation, SQLite persistence, AI gateway, PySide6 main thread).
   - Verify whether existing unit tests exist in `tests/test_<module>.py`.

