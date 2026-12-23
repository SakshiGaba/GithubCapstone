---
name: pr-preparation
description: Prepare a pull request description and reviewer checklist using verified changes and test evidence.
---

# Pull request preparation

1. Inspect the actual branch diff and `CHANGELOG.md`.
2. Use `verification.md` for test evidence; include exact results, not expected outcomes.
3. Write all required sections in `pr-draft.md`: Summary, Changes Made, Test Evidence, Known Limitations, and Reviewer Checklist.
4. Keep limitations such as performance, dependency advisories, and deployment scope explicit.
5. Do not claim a PR was opened, approved, merged, or passed CI unless the platform confirms it.
6. Do not bypass required reviews, branch protection, or failed checks.
