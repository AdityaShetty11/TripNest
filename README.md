# Trip Planner

A full-stack starter for planning travel as a solo traveler or group of friends.

## Tech Stack

- Frontend: React + TypeScript (Vite)
- Backend: FastAPI (Python)
- Database: MongoDB

## Project Structure

- frontend/ - React app
- backend/ - FastAPI app

## Run Frontend

1. cd frontend
2. cp .env.example .env
3. npm install
4. npm run dev

## Run Backend

1. cd backend
2. python -m venv .venv
3. source .venv/bin/activate
4. pip install -r requirements.txt
5. cp .env.example .env
6. uvicorn app.main:app --reload --port 8000

## Planned Next Enhancements

- JWT auth and persistent users
- Saved trips per user and per group
- AI-backed recommendations
- Budget optimizer and map integration
