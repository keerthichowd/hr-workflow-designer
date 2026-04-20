# HR Workflow Designer

> Visual drag-and-drop HR workflow builder — Tredence AI Engineering Internship submission.

Built with **React + TypeScript + React Flow + Zustand**.

## Quick Start

```bash
npm install
npm run dev
# Opens at http://localhost:5173
```

## Architecture

```
src/
├── types/          # TypeScript interfaces for all node data
├── api/mockApi.ts  # Mock GET /automations + POST /simulate
├── store/          # Zustand global state (nodes, edges, selection)
├── components/
│   ├── nodes/      # Custom React Flow node renderers
│   ├── forms/      # Per-node config forms with dynamic fields
│   └── panels/     # Sidebar, Toolbar, Sandbox modal
├── App.tsx         # Root: canvas + drag/drop + layout
└── App.css         # Full dark-theme design system
```

## Features

- Drag 5 node types from sidebar onto canvas
- Connect nodes with animated edges
- Per-node config forms (all spec fields implemented)
- Dynamic action params fetched from mock API
- Delete nodes via Delete key or trash button
- Load pre-built templates (Onboarding, Leave Approval)
- Export / Import workflow as JSON
- Workflow simulation with step-by-step animated log
- Validates: missing start/end, cycles, disconnected nodes
- MiniMap + zoom/pan controls

## Mock API

**GET /automations** — returns available automation actions with their parameter schemas

**POST /simulate** — accepts workflow JSON, returns ordered step-by-step execution result with validation

## Node Types

| Node | Key Fields |
|---|---|
| Start | Title, metadata key-value pairs |
| Task | Title, description, assignee, due date, custom fields |
| Approval | Title, approver role (dropdown), auto-approve threshold (slider) |
| Automated | Title, action (from API), dynamic params per action |
| End | Title, end message, summary report toggle |

## Tech Stack

- Vite + React + TypeScript
- @xyflow/react — canvas
- Zustand — state management  
- Lucide React — icons

## What I'd add with more time

- Undo/Redo via Zustand middleware
- Inline validation errors on canvas nodes
- Auto-layout using dagre
- Real backend with PostgreSQL persistence
