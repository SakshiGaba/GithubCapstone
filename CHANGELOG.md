# Changelog

## Unreleased

- Added the initial agentic SDLC scaffold and documentation templates for the Automated Documentation Sync capstone.
- Added role-specific Copilot agents, scoped instructions, reusable skills, prompt entry points, and a session-start reminder hook.
- Hardened item-name validation, database open/schema/query error handling, graceful shutdown, and local CORS restrictions.
- Added server unit/process integration tests, a documentation quality check, and GitHub Actions CI; Playwright and production-build checks remain part of verification.
- Updated vulnerable dependency versions to remove all critical audit findings; documented remaining noncritical advisories for review before production deployment.
- Defined and tested the 100-item, under-one-second list-render target; the local full-suite measurement was 513 ms.
