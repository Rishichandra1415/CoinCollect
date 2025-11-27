
# LINK:

http://coincollect-production.up.railway.app



# Dash & Grab — Minimal Next.js + Socket.io Prototype

Quick prototype of "Dash & Grab" (Real-time arena collectathon).

## Run locally

1. Install dependencies
```bash
npm install
```

2. Start dev server
```bash
npm run dev
```

Server runs on http://localhost:3000 and also serves Socket.io on the same origin.

## Controls
- Use mouse or touch to move your player (drag on the game canvas).
- Host creates a room via "Create Room" and shares the room id.
- Click "Start Game" to begin 30s rounds.

This is a minimal prototype for learning; you'll want to add authentication, validation, nicer visuals, and anti-cheat for production.
