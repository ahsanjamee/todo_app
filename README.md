# Todo App 

Built with NestJS + Prisma + React + Vite + Tailwind, and monorepo with Turborepo.

## Prerequisites

- Node.js 18+
- pnpm 9+
- Docker

## Setup

```bash
Copy the respected .env file to /apps/frontend and env.yaml file to /apps/backend 

# Go to project root and start mongo replica set and run the following commands

docker-compose up -d

pnpm install

pnpm prisma:generate

pnpm dev
```
