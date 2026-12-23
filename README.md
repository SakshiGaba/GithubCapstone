# GitHub Copilot Capstone: Automated Documentation Sync

This repository contains a full-stack sample app and a human-approved, agentic SDLC workflow. The capstone exercise takes a user story through requirements, architecture, design review, planning, implementation, code review, verification, and a pull request.

The user confirmed `agents/userstory.md` as the story source. It describes an item-list app; "Automated Documentation Sync" is the capstone exercise label, not a feature requirement in that story.

## Existing sample app

The repository includes a simple full-stack project:
- **Frontend:** React
- **Backend:** Node.js + Express
- **Database:** SQLite
- **Testing:** Playwright
- **Build/Scripts:** npm

## Project structure

```
.
├── .github/          # Copilot agents, instructions, skills, and hooks
├── agents/           # Existing sample-app story and review artifacts
├── client/          # React frontend (create-react-app style)
├── server/          # Express backend
│   └── db/          # SQLite database file is created here at runtime
├── tests/           # Playwright end-to-end tests
├── playwright.config.js
├── package.json     # root scripts to run everything together
└── *.md             # capstone SDLC deliverables
```

## Setup

From the project root, install all dependencies (root, server, and client):

```bash
npm run install-all
```

This runs `npm install` in the root, `server/`, and `client/` folders.

If you'd rather do it manually:

```bash
npm install
cd server && npm install
cd ../client && npm install
cd ..
```

## Running the app

Start both the backend (port 5000) and frontend (port 3000) together:

```bash
npm run dev
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api/items

The SQLite database file is created automatically at `server/db/app.db` the first time the server runs.

### Running them separately

```bash
npm run server   # starts Express with nodemon (auto-restart)
npm run client   # starts React dev server
```

## Running tests (Playwright)

Install browsers once (first time only):

```bash
npx playwright install
```

Run the test suite:

```bash
npm test
```

Playwright's config (`playwright.config.js`) is set up to automatically start both the server and client for you before running tests, so you don't need to have `npm run dev` running separately. It will reuse them if they're already running.

To view a visual HTML report of the last test run:

```bash
npx playwright show-report
```

## API endpoints

| Method | Endpoint          | Description       |
|--------|-------------------|--------------------|
| GET    | /api/health       | Health check       |
| GET    | /api/items        | List all items     |
| POST   | /api/items        | Add a new item     |
| DELETE | /api/items/:id    | Delete an item     |

## Building for production

Build the React frontend into static files:

```bash
cd client
npm run build
```

The output goes to `client/build/`. You can then serve it with any static file server, or configure Express to serve it directly (add `express.static` in `server/index.js` pointing at `../client/build`).

## Agentic SDLC workflow

1. Confirm the source user story and record clarified requirements in `requirements.md`.
2. Propose the architecture in `architecture.md`, then record review decisions in `design-review.md`.
3. Break the approved design into dependency-ordered tasks in `impl-plan.md`.
4. Implement only after human approval; record the work in `implementation.md`.
5. Complete the checklist in `code-review.md`, run the checks in `verification.md`, then prepare `pr-draft.md`.

Workflow assets live in `.github/agents/`, `.github/instructions/`, `.github/skills/`, and `.github/hooks/`. Human approval is required at stage gates. Documents remain marked pending until their required inputs and reviews are available.

## Current status

The confirmed story is implemented and the Playwright suite and client build pass. The one-second performance target and real database-failure behavior still need dedicated verification; see `verification.md` and `sdlc-state.md`.
