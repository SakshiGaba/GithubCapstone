# Requirements

## Status and source

Approved for implementation. The user confirmed `agents/userstory.docx` as the source for this capstone. It is an item-list app story; it does not specify a separate documentation-sync feature.

### User story

As a user of the app, I want to view, add, and delete items in a list, so that I can keep track of things I need without losing data between sessions.

## Functional requirements

1. The user can view all saved items.
2. The user can add an item with a plain-text name.
3. The user can delete an existing item.
4. Items persist across app and server restarts.

## Non-functional requirements

1. **Performance:** All rows in a 100-item list should render in Chromium in under one second from page navigation, using the CI environment (Node 24, local SQLite, and GitHub Actions `ubuntu-latest`).
2. **Input handling:** Reject empty or whitespace-only names and names longer than 200 characters. Validate request types before using string operations.
3. **Reliability:** API and database failures must not crash the app; the UI should show a friendly error.
4. **Data persistence:** Store items in SQLite rather than process memory.
5. **Security:** No authentication is required for the single-user scope. Use parameterized database queries and avoid returning internal database details to the client.

## Assumptions and out of scope

- Single-user use; no accounts or authentication.
- Each item has only a text name; categories and other metadata are out of scope.
- Hosting and production deployment are out of scope.

## Acceptance criteria

- [x] Existing items are displayed when the app loads.
- [x] A valid item can be added and remains after a server restart.
- [x] Empty, whitespace-only, non-string, and over-200-character names are rejected with a clear client error.
- [x] An existing item can be deleted.
- [x] Deleting an unknown item returns `404` without crashing the app.
- [x] API/database failures produce a safe response and a friendly UI message.

## Open questions

- None. The performance threshold is defined as 100 saved items rendered in under one second in the CI Chromium environment.
