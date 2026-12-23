---
name: sdlc-stage-gates
description: Move a user story through the eight capstone SDLC stages while preserving approvals, traceability, and blockers.
---

# SDLC stage gates

Use `sdlc-state.md` as the status record and follow this sequence:

1. Requirements: clarify the story and obtain approval for `requirements.md`.
2. Architecture: create `architecture.md` from approved requirements and obtain approval.
3. Design review: record risks and decisions in `design-review.md`; resolve blockers before implementation.
4. Implementation planning: order tasks and dependencies in `impl-plan.md`; obtain approval.
5. Implementation: execute only approved, unblocked tasks and record changes in `implementation.md`.
6. Review: inspect the diff against the checklist in `code-review.md`.
7. Verification: run available code and document checks; record exact evidence in `verification.md`.
8. PR: prepare the required body and reviewer checklist in `pr-draft.md`; create or merge only when explicitly authorized and platform checks permit it.

At each stage, stop for the required human decision. Never mark an approval, test, review, PR, or merge complete without evidence. Carry open risks and limitations forward instead of silently closing them.
