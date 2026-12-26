# 3W – Mini Social Post Application

A full-stack mini social post web application inspired by the **TaskPlanet** Social Page, built with **React.js + React Bootstrap**, **Node.js + Express**, and **MongoDB**.

## Project Structure

- `backend/` — Express REST API + Mongoose models (`users` and `posts` collections only)
- `frontend/` — React + Vite + React Bootstrap UI

## Features

- **Authentication:** Signup and Login with email & password (JWT-based)
- **Create Post:** Post text, image (file upload or URL), or both (neither is individually mandatory)
- **Public Feed:** Displays all users' posts with username, content, likes count, comments count, and pagination (`Load More Posts`)
- **Likes & Comments:** Instant UI updates; stores usernames of users who liked or commented inside the `posts` collection

## Local Setup

### 1. Backend
```bash
cd backend
cp .env.example .env
# Update MONGO_URI and JWT_SECRET in .env
npm install
npm run dev
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Deployment Guide

- **Database:** Create a free cluster on **MongoDB Atlas** and copy the connection string into `MONGO_URI`.
- **Backend (Render):** Create a Web Service pointing to `backend/`, build command `npm install`, start command `npm start`, and set `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL`.
- **Frontend (Vercel / Netlify):** Deploy `frontend/` with build command `npm run build`, output directory `dist`, and set `VITE_API_URL=https://<your-render-backend>/api`.
