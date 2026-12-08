# SmartFarm Frontend

Mobile-first React + Vite web client for the SmartFarm Assistant backend.

## Prerequisites

- Node.js 18+ and npm
- SmartFarm backend running locally (default `http://localhost:8080`) or deployed URL

## Setup & Run

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Environment Variables

| Variable | Default | Description |
| :--- | :--- | :--- |
| `VITE_API_URL` | `http://localhost:8080` | Base URL of the SmartFarm Spring Boot API |

## Production Build

```bash
npm run build
```
