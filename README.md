# UX Friction Detector

A full-stack web application that automatically detects UX problems on websites by analyzing user interaction data and uses AI to suggest improvements.

## Tech Stack

- **Frontend:** React + Vite + TailwindCSS
- **Backend:** Node.js + Express
- **Database:** MongoDB
- **AI:** OpenAI API (optional)
- **Tracking:** Vanilla JavaScript snippet for embedding on any website

## Project Structure

```
ux-friction-detector/
├── client/          # React dashboard (Vite + Tailwind)
├── server/          # Express API + friction engine
├── tracker/         # tracker.js for website embedding
├── demo-site/       # Demo page with tracker included
├── package.json     # Root scripts
└── README.md
```

## Prerequisites

- **Node.js** 18+
- **MongoDB** running locally (e.g. `mongod`) or a connection string

## Quick Start

### 1. Install dependencies

From the project root:

```bash
npm run install:all
```

Or manually:

```bash
npm install
cd server && npm install
cd ../client && npm install
```

### 2. Configure environment

Copy the example env and add your MongoDB (and optional OpenAI) key:

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:

- `MONGODB_URI` – default `mongodb://127.0.0.1:27017/ux-friction-detector`
- `OPENAI_API_KEY` – optional; if set, the dashboard will fetch AI UX suggestions

### 3. Start the server

```bash
npm run server
```

Or from `server/`:

```bash
node --watch src/index.js
```

Server runs at **http://localhost:3001**. It serves:

- API: `http://localhost:3001/api/...`
- Tracker script: `http://localhost:3001/tracker/tracker.js`
- Demo site: `http://localhost:3001/demo/`

### 4. Start the frontend

In a second terminal:

```bash
npm run client
```

Dashboard runs at **http://localhost:5173**.

### 5. Connect the tracker (demo)

1. Open the **demo site**: http://localhost:3001/demo/
2. Click around, scroll, and interact (e.g. click repeatedly on the image or gray cards).
3. In the dashboard, click **Generate report** to run the friction engine.
4. View **UX Health Score**, **Friction alerts**, **Click heatmap**, and **AI UX suggestions** (if `OPENAI_API_KEY` is set).

## Embedding the tracker on your own site

Add before `</body>`:

```html
<script>
  window.UX_FRICTION_API = 'https://your-api-domain.com';  // or http://localhost:3001 for dev
  window.UX_FRICTION_WEBSITE_ID = 'your-website-id';       // e.g. 'demo' or your API key
</script>
<script src="https://your-api-domain.com/tracker/tracker.js"></script>
```

The script records:

- **Clicks** – position, element tag, id, class, text, whether it’s interactive
- **Scroll** – depth and timestamp
- **Mouse position** – sampled for heatmaps

Data is sent in batches to `POST /api/events/ingest`.

## API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/websites/default` | Get or create demo website |
| POST | `/api/events/ingest` | Ingest events (tracker) |
| GET | `/api/events?websiteId=...` | List events |
| GET | `/api/events/stats?websiteId=...` | Aggregated stats |
| GET | `/api/friction/report/:websiteId` | Latest friction report |
| POST | `/api/friction/report/:websiteId/generate?hours=24` | Generate report |
| GET | `/api/suggestions/:websiteId` | AI suggestions from report |

## Friction detection

The engine derives:

- **Rage clicks** – same zone clicked 5+ times
- **Dead clicks** – clicks on non-interactive elements (e.g. `div`, `span`, `img`)
- **Scroll abandonment** – low average scroll depth per page
- **High interaction zones** – for heatmaps

A **UX Health Score** (0–100) is computed from these signals.

## Running everything at once

From the project root:

```bash
npm run dev
```

This starts both the server and the client (requires `concurrently`).

## License

MIT.
