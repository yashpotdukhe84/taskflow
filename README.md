# 🗂️ TaskFlow — Project Management App

A full-featured project & task management web app with role-based access control, built with React + Vite, powered by Claude AI.

## 🔗 Live Demo
> Replace with your Railway URL after deploying

## ✨ Features

- **Authentication** — Signup / Login with persistent sessions
- **Role-Based Access Control** — Admin vs Member with enforced permissions
- **Project Management** — Create, edit, delete projects with team assignment & color coding
- **Task Tracking** — Kanban board (To Do / In Progress / Done) with filters
- **Dashboard** — Stats, project progress bars, overdue alerts, recent tasks
- **Team View** — Admin-only member overview with per-user task stats
- **AI Features** — Claude-powered task descriptions, priority suggestions, and project insights

## 🔐 Demo Accounts

| Role   | Email           | Password  |
|--------|-----------------|-----------|
| Admin  | alex@demo.com   | demo123   |
| Member | sam@demo.com    | demo123   |
| Member | jordan@demo.com | demo123   |

## 🛠️ Tech Stack

- React 18 + Vite
- Claude API (`claude-sonnet-4-20250514`) for AI features
- localStorage for data persistence
- Deployed on Railway

## 🚀 Run Locally

```bash
npm install
npm run dev
```

## 📦 Deploy to Railway

1. Push this repo to GitHub
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Select this repo — Railway auto-detects the config
4. Settings → Generate Domain → done!

## 🏗️ Project Structure

```
taskflow/
├── src/
│   ├── App.jsx       # Full app: Auth, Dashboard, Tasks, Projects, Team
│   ├── main.jsx      # React entry point
│   └── index.css     # Global reset
├── index.html
├── railway.json      # Railway deploy config
├── package.json
└── vite.config.js
```

## ⚙️ RBAC Rules

| Action                  | Admin | Member          |
|-------------------------|-------|-----------------|
| Create/edit/delete projects | ✅  | ❌              |
| View all projects       | ✅    | Own projects only|
| Assign tasks to anyone  | ✅    | ❌              |
| Edit any task           | ✅    | Own tasks only  |
| Delete tasks            | ✅    | ❌              |
| View Team page          | ✅    | ❌              |
