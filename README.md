# GiveItAway

A peer-to-peer donation platform for sharing useful items with people nearby.

## Stack

React + TypeScript + Vite · Node.js + Express · MongoDB · Socket.IO · Multer · Cloudinary

## Run locally

1. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI` (and optional Cloudinary credentials).
2. Install dependencies: `npm install`, `npm install --prefix server`, `npm install --prefix client`.
3. Start both apps with `npm run dev`.

The web app runs at `http://localhost:5173`; the API runs at `http://localhost:4000`.
