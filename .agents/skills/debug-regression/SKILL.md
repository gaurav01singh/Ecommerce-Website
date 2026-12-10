---
name: debug-regression
description: >-
  Investigate, isolate, and fix bugs and regressions in JobPilot AI.
  Use when analyzing test failures, application crashes, concurrency deadlocks, or automation stalls.
---

# Skill: Debug Regression

Use this skill to diagnose and fix regressions, crash dumps, or unexpected behavior in JobPilot.

## Root Cause Analysis Procedure

### 1. Reproduce & Inspect Evidence
- If a test failed, run it in isolation with verbose output:
  ```bash
  .venv/bin/python -m unittest tests/test_<module>.py -v
  ```
- If a desktop crash occurred, inspect sanitized diagnostic dumps in:
  `logs/crash_dumps/`
- Check runtime logs for platform engines in:
  `logs/`

### 2. Common JobPilot Regression Patterns
- **Qt Thread Freezing:** Heavy I/O or sleep called directly from `app/ui/views/` instead of inside a worker `QThread`.
- **SQLite Database Locks:** Long-running transaction or unclosed session blocking WAL mode (`database is locked`). Ensure transactions are committed immediately and sessions are closed in `finally:` blocks.
- **Browser Lock Collisions:** Chrome singleton lock not cleared after abnormal process termination. Check `ProcessManager.is_pid_alive` and `modules/browser_lock.py`.
- **Subprocess Pipe Deadlocks:** Reading subprocess stdout without consuming stderr in reader threads.

### 3. Minimal-Diff Fix
- Formulate a hypothesis backed by code evidence.
- Apply the smallest safe fix that addresses root cause.
- Never rewrite unrelated functions or modify public interfaces.

### 4. Verification
- Re-run the failing test:
  ```bash
  .venv/bin/python -m unittest tests/test_<module>.py
  ```
- Run the full test suite to guarantee zero side effects:
  ```bash
  .venv/bin/python -m unittest discover -s tests
  ```

