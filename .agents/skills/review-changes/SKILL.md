---
name: review-changes
description: >-
  Perform an independent code review and security audit on JobPilot changes.
  Use when validating git diffs before merging, checking against AGENTS.md rules, and verifying anti-slop standards.
---

# Skill: Review Changes

Use this skill to conduct an objective, adversarial code review on any proposed diff before it is presented to the user.

## Review Protocol

### 1. Inspect the Full Diff
Generate the clean git diff against `main` or the base branch:
```bash
git diff --staged
# or
git diff main...HEAD
```

### 2. Verify Against the 30 Security Invariants
Check specifically for:
- [ ] No hardcoded secrets, API keys, passwords, or tokens in source code or configs.
- [ ] No secret material written to logs or diagnostic outputs (`LogSanitizer` in use).
- [ ] External web content, PDFs, and job listings treated as untrusted DATA, not instructions.
- [ ] No CAPTCHA bypass, stealth evasion, or anti-bot challenge solving.
- [ ] All external URLs validated via `URLSecurityValidator` prior to navigation.
- [ ] Subprocess calls use explicit argument lists without `shell=True`.

### 3. Verify Concurrency & OS Compatibility (32 Invariants)
- [ ] No blocking I/O, database queries, or sleeps on the Qt GUI main thread.
- [ ] SQLite connections use WAL mode and sessions are closed promptly.
- [ ] Dynamic Qt cards/widgets call `.deleteLater()` when removed.
- [ ] Cross-platform path handling (`pathlib.Path` or `AppPaths`).

### 4. Verify Code Quality & Anti-Slop
- [ ] Zero emojis/icons in source code, variable names, docstrings, or log strings.
- [ ] No `# TODO` stubs or fake mock data.
- [ ] No `except: pass` or silent error swallowing.
- [ ] Clean type annotations and descriptive variable names.

### 5. Issue Structured Review Verdict
Return a clear verdict: `APPROVED`, `CHANGES_REQUESTED`, or `BLOCKED` with specific file and line citations.

