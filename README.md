# Office Chore Manager

An Outlook-style office chore calendar with recurring schedules, team assignments, and real-time sync.

## Requirements

- Node.js 18+ ([nodejs.org](https://nodejs.org))

## Quick start (development)

```bash
cd office-chores
npm run install:all   # installs server + client dependencies
npm run dev           # starts Express on :3001 and Vite dev server on :5173
```

Open **http://localhost:5173** in your browser.

## Production build

```bash
npm run build         # compiles TypeScript server + builds React client
npm start             # serves everything from http://localhost:3001
```

Open **http://localhost:3001** — share this URL with your team on the same network.

## Data & backups

All data is stored in `server/data/chores.db` (SQLite).  
To back up: copy that file. To restore: replace it.

## Features

- **Month / Week / Agenda** calendar views (Outlook-style)
- **Add / edit / delete chores** — click any day or use the "+ New Chore" button
- **Recurring schedules** — Daily, Weekly (with specific weekdays), Monthly, with optional COUNT or end-date cap
- **Team member management** — add/remove members from the sidebar
- **Assignee rotation** — chores auto-rotate through a team member list each recurrence
- **Mark complete / skip** — click any event to update its status
- **Real-time sync** — changes appear instantly on all open browser tabs (Socket.io)
