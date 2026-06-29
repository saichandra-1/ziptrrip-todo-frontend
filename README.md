# Frontend — Todo React App

Multi-page React application for managing todos.

## Tech Stack

| Tool | Purpose |
|------|---------|
| React 18 | UI library |
| React Router DOM v6 | Multi-page routing |
| Axios | HTTP client |

## Setup

```bash
npm install
npm start
# Runs on http://localhost:3000
```

> Requires the backend running on `http://localhost:5000`.

## Project Structure

```
frontend/src/
├── index.jsx              # React entry point
├── App.jsx                # Router setup
├── api.js                 # Axios API calls
└── pages/
    ├── TodoList.jsx        # Page 1 — Todo list
    └── TodoDetail.jsx      # Page 2 — Single todo
```

## Pages

### Page 1 — Todo List (`/`)

The main dashboard showing all todos.

**Features:**
- **Create** a new todo via inline form (title, description, priority, due date, tags)
- **View** all todos in a list with priority color-coded left border
- **Edit** any todo inline without leaving the page
- **Delete** a todo with a confirmation prompt
- **Toggle completion** with a checkbox
- **Search** todos by title (live filter)
- **Filter** by status (All / Active / Completed)
- **Filter** by priority (All / Low / Medium / High)
- **Overdue indicator** — due date turns red with ⚠️ if past due and not completed
- **Completion counter** showing `done/total` in the header
- **Tags** displayed as pills on each todo item
- **Click todo title** navigates to the detail page

---

### Page 2 — Todo Detail (`/todo?id=<todoId>`)

A dedicated view for a single todo, accessed via the `id` query parameter.

**Features:**
- **Display** all fields: title, description, priority, due date, tags, created timestamp, last updated timestamp
- **Priority color bar** at the top of the card (red/amber/green)
- **Overdue warning** on the due date if past deadline
- **Toggle completion** (Mark Complete / Mark Active)
- **Edit** todo inline on the same page
- **Delete** todo and redirect back to the list
- **Back button** to return to the todo list
- **Error state** if an invalid or missing `id` is provided
