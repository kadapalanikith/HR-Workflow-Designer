# HR Workflow Designer

> **Tredence Analytics — Full Stack Engineering Intern Case Study**  
> A production-ready MERN stack application for visually creating, editing, and simulating HR workflows.

[![Node.js](https://img.shields.io/badge/Node.js-18+-green)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-blue)](https://reactjs.org)
[![MongoDB Atlas](https://img.shields.io/badge/MongoDB-Atlas-brightgreen)](https://www.mongodb.com/atlas)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## 📂 Repository Structure

```
hr-workflow-designer/
├── client/                 ← React + Vite frontend
│   ├── src/
│   │   ├── api/            ← Axios instance + endpoint modules
│   │   ├── components/
│   │   │   ├── canvas/     ← ReactFlow canvas wrapper
│   │   │   ├── forms/      ← Node edit forms + panel
│   │   │   ├── nodes/      ← 5 custom ReactFlow nodes
│   │   │   ├── sidebar/    ← Draggable node palette
│   │   │   ├── simulation/ ← Simulation results slide-over
│   │   │   └── toolbar/    ← Top action bar
│   │   ├── hooks/          ← useAutomations, useDragDrop, useWorkflowActions
│   │   ├── pages/          ← WorkflowDesigner.jsx (root page)
│   │   ├── store/          ← Zustand global state
│   │   ├── styles/         ← globals.css design system
│   │   └── utils/          ← uuid, workflowUtils (validate + serialize)
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
│
├── server/                 ← Express + Mongoose backend
│   ├── src/
│   │   ├── config/db.js    ← MongoDB Atlas connection
│   │   ├── models/         ← Workflow, Automation schemas
│   │   ├── routes/         ← automations, simulate, workflows
│   │   ├── services/
│   │   │   └── simulationEngine.js  ← Kahn's toposort engine
│   │   ├── app.js          ← Express + CORS + routes
│   │   ├── index.js        ← Server entry point
│   │   └── seed.js         ← MongoDB Atlas seeder
│   ├── .env.example
│   └── package.json
│
├── render.yaml             ← Render.com deploy config
├── .gitignore
├── package.json            ← Root convenience scripts
└── README.md
```

---

## 🚀 Local Development

### Prerequisites
- **Node.js** ≥ 18
- **MongoDB Atlas** account (free tier is fine) — or local MongoDB

### Step 1 — Clone the Repo

```bash
git clone https://github.com/your-username/hr-workflow-designer.git
cd hr-workflow-designer
```

### Step 2 — Configure Environment

```bash
# Server env
cp server/.env.example server/.env
# → Edit server/.env and paste your Atlas connection string into MONGO_URI

# Client env (optional in dev — Vite proxy handles /api automatically)
cp client/.env.example client/.env
```

**`server/.env` filled in:**
```env
PORT=5000
MONGO_URI=mongodb+srv://YOUR_USER:YOUR_PASS@cluster0.xxxxx.mongodb.net/hr_workflow?retryWrites=true&w=majority
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### Step 3 — Install Dependencies

```bash
cd server && npm install
cd ../client && npm install
```

### Step 4 — Seed the Automations Catalog

```bash
cd server
node src/seed.js
# ✅ Seeded 8 automations.
```

### Step 5 — Start Both Servers

**Terminal A — Backend:**
```bash
cd server
npm run dev
# → Server: http://localhost:5000
```

**Terminal B — Frontend:**
```bash
cd client
npm run dev
# → App: http://localhost:5173
```

---

## 🌐 MongoDB Atlas Setup

1. Create a free cluster at [cloud.mongodb.com](https://cloud.mongodb.com)
2. **Database Access** → Add a user with `readWrite` on your DB
3. **Network Access** → Add `0.0.0.0/0` (allow all) for development; restrict in production
4. **Connect** → Drivers → Node.js → Copy connection string
5. Paste into `server/.env` as `MONGO_URI`, replacing `<password>` and `<dbname>`

---

## ☁️ Production Deployment

### Backend → Render.com

1. Push server code to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your GitHub repository
4. Set **Root Directory**: `server`
5. **Build Command**: `npm install`
6. **Start Command**: `npm start`
7. Add Environment Variables in the Render dashboard:
   - `MONGO_URI` = your Atlas connection string
   - `CLIENT_URL` = your Vercel frontend URL (e.g. `https://hr-workflow.vercel.app`)
   - `NODE_ENV` = `production`

### Frontend → Vercel

1. Push client code to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project
3. Import your repository, set **Root Directory** to `client`
4. Add Environment Variable:
   - `VITE_API_URL` = your Render backend URL (e.g. `https://hr-workflow-api.onrender.com`)
5. Deploy — Vercel auto-detects Vite ✓

> **Note:** After deploying, run `node src/seed.js` once against the Atlas DB to populate automations.

---

## 🔌 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/automations` | List automation actions catalog |
| `GET` | `/api/automations/:id` | Get single automation |
| `POST` | `/api/simulate` | Run workflow simulation |
| `GET` | `/api/workflows` | List saved workflows |
| `GET` | `/api/workflows/:id` | Get workflow by ID |
| `POST` | `/api/workflows` | Create new workflow |
| `PUT` | `/api/workflows/:id` | Update workflow |
| `DELETE` | `/api/workflows/:id` | Delete workflow |

### `GET /api/automations` — Example Response
```json
[
  { "id": "send_email", "label": "Send Email", "params": ["to", "subject", "body"] },
  { "id": "generate_doc", "label": "Generate Document", "params": ["template", "recipient"] },
  { "id": "notify_slack", "label": "Send Slack Notification", "params": ["channel", "message"] }
]
```

### `POST /api/simulate` — Example Request / Response
```json
// Request body
{
  "nodes": [
    { "id": "1", "type": "startNode", "data": { "label": "Onboarding Start" } },
    { "id": "2", "type": "taskNode",  "data": { "label": "Collect ID", "assignee": "HR" } },
    { "id": "3", "type": "endNode",   "data": { "label": "Done" } }
  ],
  "edges": [
    { "id": "e1", "source": "1", "target": "2" },
    { "id": "e2", "source": "2", "target": "3" }
  ]
}

// Response
{
  "success": true,
  "errors": [],
  "steps": [
    { "stepIndex": 1, "nodeType": "startNode", "message": "▶ Workflow started: \"Onboarding Start\"", "status": "started" },
    { "stepIndex": 2, "nodeType": "taskNode",  "message": "📋 Task \"Collect ID\" assigned to HR", "status": "completed" },
    { "stepIndex": 3, "nodeType": "endNode",   "message": "🏁 Workflow ended: \"Process complete\"", "status": "finished" }
  ],
  "summary": { "totalSteps": 3, "taskCount": 1, "approvalCount": 0, "automatedCount": 0 }
}
```

---

## ✨ Features

| Feature | Status |
|---------|--------|
| Drag-and-drop 5 custom node types | ✅ |
| Node config forms (dynamic fields) | ✅ |
| `GET /automations` + `POST /simulate` API | ✅ |
| Step-by-step simulation timeline | ✅ |
| Client + server validation | ✅ |
| MongoDB Atlas persistence (CRUD) | ✅ |
| Undo / Redo (50-step history) | ✅ |
| Export / Import workflow as JSON | ✅ |
| Minimap + Controls | ✅ |
| Keyboard shortcuts (Ctrl+Z, Ctrl+Y) | ✅ |
| Vercel + Render deploy configs | ✅ |

---

## 🧠 Architecture Decisions

| Decision | Rationale |
|----------|-----------|
| **Zustand** over Redux | Zero boilerplate, direct mutations, perfect for high-frequency canvas updates |
| **Kahn's toposort** for simulation | O(V+E), detects cycles, produces execution order in one pass |
| **Mongoose Mixed** for nodes/edges | React Flow node schema evolves freely — avoids rigid migrations |
| **Pure simulation engine** | No side effects → trivially unit testable |
| **Vite proxy in dev** | No CORS headers required locally, matches production nginx proxy-pass pattern |
| **Modular node forms** | Adding a new node type = 1 component + 1 form + 2 registry entries |

---

## 🔮 What I'd Add With More Time

- [ ] Conditional branching edges on Approval nodes (yes/no paths)
- [ ] Auto-layout with Dagre.js
- [ ] Real-time collaboration via WebSockets
- [ ] Full TypeScript migration
- [ ] Unit tests with Vitest + React Testing Library
- [ ] Node version history / diff view
- [ ] Workflow versioning in MongoDB

---

*Built with a senior engineering mindset — ship fast, ship clean, ship scalable.*
