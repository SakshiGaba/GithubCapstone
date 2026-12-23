# Architecture

## Status

Approved for implementation based on the confirmed item-list user story. The current code follows this component structure.

## Overview

Use a React client, an Express REST API, and a local SQLite database. Playwright exercises the end-to-end user flows. This describes the current sample app and proposed boundary between components; it is not a design for additional documentation-sync functionality.

## Components and responsibilities

### React client (`client/`)

- Renders the item list and add/delete controls.
- Calls the API through the development proxy.
- Displays loading, empty, and friendly error states.

### Express API (`server/`)

- Validates item input and exposes the item and health endpoints.
- Reads and writes records in SQLite.
- Returns `400` for invalid input, `404` for an unknown item, and safe `500` responses for server/database failures.

### SQLite (`server/db/app.db`)

- Persists item IDs and names between server restarts.
- Uses parameterized SQL for values.

### Playwright (`tests/`)

- Starts or reuses the client and API using `playwright.config.js`.
- Verifies the principal user flows and relevant error cases.

## API contract

| Method | Endpoint | Success | Expected errors |
|---|---|---|---|
| `GET` | `/api/health` | `200` health status | `500` if unavailable |
| `GET` | `/api/items` | `200` item array | Safe `500` on database failure |
| `POST` | `/api/items` | `201` created item | `400` for invalid name; safe `500` on database failure |
| `DELETE` | `/api/items/:id` | `200` deletion result | `404` if no item exists; safe `500` on database failure |

## Data flow

1. The user submits an add/delete action or opens the list in the React client.
2. The client sends an HTTP request to the Express API.
3. The API validates input, executes a parameterized SQLite query, and returns a JSON response.
4. The client updates the view or displays a friendly error.

## Technology choices

- **React:** existing client and component model.
- **Express:** small REST API for the single-user app.
- **SQLite:** local persistence without a separate database service.
- **Playwright:** browser-level verification of client/API behavior.

## Data flow diagram

```mermaid
flowchart LR
    U[User] --> C[React client]
    C -->|HTTP/JSON| A[Express API]
    A -->|Parameterized SQL| D[(SQLite)]
    D --> A
    A -->|JSON response| C
    T[Playwright tests] --> C
    T --> A
```

## Constraints and open questions

- Intended for a single user and low write concurrency.
- The one-second list-load target needs a defined dataset and measured verification.
- The one-second list-load target needs a defined dataset and measured verification.
