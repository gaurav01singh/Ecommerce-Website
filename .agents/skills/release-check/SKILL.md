---
name: release-check
description: >-
  Execute the mandatory 3-gate pre-release validation for JobPilot AI.
  Use before preparing a release, tagging a version, or completing an engineering milestone.
---

# Skill: Release Check

Use this skill to execute the mandatory 3-Gate verification protocol defined in `AGENTS.md` before any release, tag, or milestone completion.

## Mandatory 3-Gate Verification Protocol

### Gate 1: Syntax & Compilation Sanity
Verify syntax across all core modules and entry points:
```bash
.venv/bin/python -m py_compile run_desktop.py runAiBot.py app.py config/*.py modules/*.py platforms/*.py tests/*.py
```
*Gate 1 must exit with code 0.*

### Gate 2: Full Unit & Regression Test Suite
Run the automated test suite discovery:
```bash
.venv/bin/python -m unittest discover -s tests
```
*Gate 2 must report all tests passing with 0 errors and 0 failures.*

### Gate 3: Headless PySide6 Desktop GUI Sanity Test
Validate application initialization, ThemeManager tokens, and clean window teardown:
```bash
.venv/bin/python run_desktop.py --offscreen --test-run
```
*Gate 3 must initialize QApplication, construct MainWindow, and cleanly exit with code 0.*

## Additional Release Invariants
- Verify that `version.py`, `app/__init__.py`, and `pyproject.toml` version strings are synchronized.
- Verify that no sensitive files (`.env`, `data/profiles/`, `data/*.db`) are tracked in git.
- Verify remote branch alignment: `git pull --rebase origin main`.
- **Never commit or push release tags without explicit user authorization.**

