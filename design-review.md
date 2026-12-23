# Design Review

## Review status

Approved for implementation. The review considered the architecture and existing application baseline; findings below were addressed where noted.

## Findings and decisions

1. **Request validation**
   - Finding: The server rejects empty and overlong names, but assumes `name` is a string.
   - Decision: Validate request shape and type before trimming; reject missing, non-string, whitespace-only, and over-200-character values with `400`.
   - Outcome: Implemented in `server/item-validation.js`; unit and API tests cover missing, wrong-type, empty, and length cases.

2. **Database errors**
   - Finding: Current API handlers return raw SQLite error messages. Database initialization errors are not handled explicitly.
   - Decision: Return a generic client-facing `500`, log diagnostic details server-side, and handle initialization failure.
   - Outcome: Database open/schema failures now fail startup explicitly; query failures return a generic `500`. Process-level integration tests cover both paths.

3. **Client response handling**
   - Finding: The list-loading flow parses JSON without checking `response.ok`, so an API error response may be treated as an item list.
   - Decision: Check HTTP status for load/add/delete, retain a usable UI state, and show a friendly message on failure.
   - Outcome: Implemented; a Playwright test verifies a failed list request does not expose server details.

4. **Delete not found**
   - Finding: The API already returns `404` when no row is deleted, and a Playwright API test exists.
   - Decision: Keep this contract and preserve the test.

5. **SQLite concurrency**
   - Finding: SQLite may serialize concurrent writes.
   - Decision: Accept for the single-user, low-traffic scope; revisit if the deployment or concurrency requirements change.

6. **Cross-origin requests**
   - Finding: The server enables broad CORS, while the React client uses a development proxy.
   - Decision: Restrict CORS to the local client origin; revisit if the deployment topology changes.
   - Outcome: Implemented and covered by an API test for allowed and untrusted origins.

## Review checklist

- [x] Components and responsibilities cover the confirmed item-list story.
- [x] Data flow and API contract are documented.
- [x] Security and failure risks have explicit proposed decisions.
- [x] Technology choices match the current sample app.
- [x] Human approval received.

## Approval

- Reviewer: User
- Date: 2026-12-23
- Decision: Approved for implementation
