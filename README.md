# Todo App Monorepo

A monorepo setup using **Turborepo** with a **NestJS** backend and **React + Vite + Tailwind** frontend.

## Structure

```
todo_app/
├── apps/
│   ├── backend/      # NestJS API
│   └── frontend/     # React + Vite + Tailwind
├── turbo.json
├── pnpm-workspace.yaml
└── package.json
```

## Prerequisites

- Node.js 18+
- pnpm 9+

## Getting Started

### 1. Install dependencies

```bash
pnpm install
```

### 2. Run development servers

Run both apps:

```bash
pnpm dev
```

Or run individually:

```bash
pnpm dev:backend    # NestJS on http://localhost:3000
pnpm dev:frontend   # Vite on http://localhost:5173
```

### 3. Build for production

```bash
pnpm build
```

## Environment Variables

### Backend (`apps/backend/.env`)

```
PORT=3000
FRONTEND_URL=http://localhost:5173
```

### Frontend (`apps/frontend/.env`)

```
VITE_API_URL=http://localhost:3000
```

## Tech Stack

- **Monorepo**: Turborepo
- **Backend**: NestJS
- **Frontend**: React, Vite, Tailwind CSS v4
- **Package Manager**: pnpm

