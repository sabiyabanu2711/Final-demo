# TaskFlow — Full-Stack Task & Project Tracker

TaskFlow is a simple, professional full-stack web application for managing tasks and project milestones. It pairs a **React + Vite** dashboard with a **Node.js + Express** REST API and persistent JSON file storage.

> **Screenshot tip (for submission & LinkedIn):** Start the app (`npm run dev`), take a screenshot of the dashboard, and save it as `docs/screenshot.png` (then add `![TaskFlow Dashboard](./docs/screenshot.png)` here before pushing to GitHub).

## Features

- **Live KPI Dashboard**: Track total, to-do, in-progress, and completed task counts along with an overall completion progress bar.
- **Full CRUD Workflow**: Create, edit, update status, and delete tasks with instant UI feedback and inline delete confirmation.
- **Search & Multi-Facet Filtering**: Filter tasks by status tab, priority (`high`, `medium`, `low`), category (`Frontend`, `Backend`, `Design`, `Testing`, `General`), or keyword search.
- **REST API with Validation**: Clean Express endpoints with input validation, proper HTTP status codes, and persistent JSON storage (`server/data/tasks.json`).
- **Automated API Tests**: Integration tests powered by Node's built-in `node --test` runner.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite, Lucide Icons, CSS3 |
| Backend | Node.js, Express 4, CORS |
| Storage | Local JSON persistence (`server/data/tasks.json`) |
| Testing | Node.js built-in test runner (`node:test`) |

## Project Structure

```text
.
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── components/      # Header, StatsBar, FilterBar, TaskCard, TaskFormModal
│   │   ├── api.js           # Fetch client for /api endpoints
│   │   ├── App.jsx          # Main dashboard container
│   │   └── index.css        # Responsive styles
│   └── vite.config.js       # Vite proxy (/api -> localhost:5000)
├── server/                  # Node.js + Express backend
│   ├── data/tasks.json      # Seeded persistent task store
│   ├── src/
│   │   ├── app.js           # Express routes and error handling
│   │   ├── store.js         # Serialized JSON file store
│   │   └── validate.js      # Request payload validation
│   ├── test/api.test.js     # Automated REST API tests
│   └── index.js             # Server entry point
├── docs/
│   └── DEMO_GUIDE.md        # 5-minute demo script, feedback template & LinkedIn draft
├── scripts/manage.js        # Cross-platform setup & dev launcher
└── package.json             # Root scripts
```

## Prerequisites

- **Node.js** 20 or higher (`node -v`)
- **npm** 10 or higher (`npm -v`)

## How to Run Locally

### 1. Install Dependencies

From the project root (`d:\Final demo`), install both backend and frontend dependencies:

```bash
npm run setup
```

### 2. Run in Development Mode (Recommended for Demo)

Start both the Node.js API (`http://localhost:5000`) and the React UI (`http://localhost:5173`) with one command:

```bash
npm run dev
```

Open **[http://localhost:5173](http://localhost:5173)** in your browser.

### 3. Run in Production Mode (Single Server)

Build the React frontend and serve both the UI and API from Node.js on port `5000`:

```bash
npm run build
npm start
```

Open **[http://localhost:5000](http://localhost:5000)** in your browser.

### 4. Run Automated Tests

Run the backend API integration test suite:

```bash
npm test
```

## API Reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Check API server status |
| `GET` | `/api/tasks` | List tasks (supports `status`, `priority`, `category`, `search` query params) |
| `GET` | `/api/tasks/:id` | Get a single task by ID |
| `POST` | `/api/tasks` | Create a new task |
| `PATCH` | `/api/tasks/:id` | Update task fields (`title`, `description`, `status`, `priority`, `category`, `dueDate`) |
| `DELETE` | `/api/tasks/:id` | Delete a task |

## Week 8 Demo & Submission Docs

See [docs/DEMO_GUIDE.md](./docs/DEMO_GUIDE.md) for the one-sentence hand-in summary, timed 5-minute demo script, mentor feedback notes template, and LinkedIn post draft.
