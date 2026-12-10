---
name: implement-feature
description: >-
  Implement a new feature or service enhancement in JobPilot AI safely in an isolated branch.
  Use when writing new code, adding endpoints, or extending services while preserving existing functionality.
---

# Skill: Implement Feature

Use this skill to implement new capabilities or extend existing services in JobPilot following the 8-phase lifecycle.

## Implementation Procedure

### 1. Pre-Implementation Checklist
- Verify requirements and scope boundaries with the user.
- Verify that no duplicate service or parallel architecture is introduced (reuse existing classes in `app/services/`).
- Create an isolated feature branch:
  ```bash
  git checkout -b feat/<feature-name>
  ```

### 2. Implementation Rules
- **Thread Safety:** Never place network calls, browser drivers, database queries, or AI requests on the Qt GUI main thread. Use `QThread` workers with Qt signal/slot communication.
- **Persistence:** Use `get_db_session()` context managers. Keep transactions short. Never leave sessions open across network I/O or browser actions.
- **Defensive Error Handling:** Never write `except: pass`. Distinguish between `FAILED`, `STATUS_UNKNOWN`, and `MANUAL_REQUIRED`.
- **Zero AI Slop:** Strictly typed functions. No emojis or decorative icons in code or logs. No mock placeholders or unverified data.

### 3. Syntax & Compilation Check
Immediately verify compilation after edits:
```bash
.venv/bin/python -m py_compile <modified_files>
```

### 4. Test Development
Add corresponding unit tests in `tests/` following the existing `unittest` pattern. Execute targeted tests:
```bash
.venv/bin/python -m unittest tests/test_<feature>.py
```

