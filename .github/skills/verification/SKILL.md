---
name: verification
description: Verify application behavior and documentation quality with reproducible commands and evidence.
---

# Verification

1. Read `verification.md`, package scripts, and the changes under test.
2. Run focused unit and integration tests, the Playwright suite, the production build, and `npm run verify:docs` when relevant.
3. Check each command's exit code and inspect failures; do not treat a started or partial run as passing.
4. Run dependency audits when dependency safety is in scope. Record advisories and distinguish them from test failures.
5. Update `verification.md` with exact commands, results, limitations, and any unmeasured requirement.
6. Do not claim the performance target is met until a dataset and measurement are defined and tested.
