# PresyongBayan — Frontend

PresyongBayan is a web-based market price comparison and budget meal planning application.

This folder contains the frontend application. Backend implementation and server-side responsibilities are maintained separately.

## Technology

- React
- TypeScript
- Vite
- Tailwind CSS

## Requirements

- Node.js
- npm

## Setup

Install the frontend dependencies:

```bash
npm install
```

## Development

Start the local development server:

```bash
npm run dev
```

## Verification

Run the frontend checks:

```bash
npm run lint
npm run audit:frontend
npx tsc -p tsconfig.app.json --noEmit
npx tsc -p tsconfig.node.json --noEmit
```

## Production build

```bash
npm run build
```

## Available audit commands

- `npm run audit:frontend` — runs the complete frontend audit
- `npm run audit:syntax` — checks source syntax
- `npm run audit:routes` — checks frontend routes
- `npm run audit:router` — checks router compatibility
- `npm run audit:lock` — checks package-lock metadata
- `npm run audit:api-touchpoints` — inventories frontend API touchpoints

## Scope

This is the frontend project. Backend services, database implementation, and server-side logic are maintained separately.