# Requirements

## Status and source

Approved for implementation. The user confirmed the existing story in `agents/userstory.md` as the source for this capstone. It is an item-list app story; it does not specify a separate documentation-sync feature.

### User story

As a user of the app, I want to view, add, and delete items in a list, so that I can keep track of things I need without losing data between sessions.

## Functional requirements

1. The user can view all saved items.
2. The user can add an item with a plain-text name.
3. The user can delete an existing item.
4. Items persist across app and server restarts.

## Non-functional requirements

1. **Performance:** The list should load in under one second for a typical small list. This target still needs measurement.
2. **Input handling:** Reject empty or whitespace-only names and names longer than 200 characters. Validate request types before using string operations.
3. **Reliability:** API and database failures must not crash the app; the UI should show a friendly error.
4. **Data persistence:** Store items in SQLite rather than process memory.
5. **Security:** No authentication is required for the single-user scope. Use parameterized database queries and avoid returning internal database details to the client.

## Assumptions and out of scope

- Single-user use; no accounts or authentication.
- Each item has only a text name; categories and other metadata are out of scope.
- Hosting and production deployment are out of scope.

## Acceptance criteria

- [ ] Existing items are displayed when the app loads.
- [ ] A valid item can be added and remains after a server restart.
- [ ] Empty, whitespace-only, non-string, and over-200-character names are rejected with a clear client error.
- [ ] An existing item can be deleted.
- [ ] Deleting an unknown item returns `404` without crashing the app.
- [ ] API/database failures produce a safe response and a friendly UI message.

## Open questions

- Confirm the one-second performance target with a measurable list size and test environment before treating it as a release threshold.
