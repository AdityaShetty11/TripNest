# Backend (FastAPI)

## Setup

1. Create and activate a virtual environment.
2. Install dependencies:
   pip install -r requirements.txt
3. Copy env file:
   cp .env.example .env
4. Run API server:
   uvicorn app.main:app --reload --port 8000

## API Endpoints

- GET /health
- POST /api/auth/register
- POST /api/auth/login
- POST /api/trips/plan
- GET /api/trips/popular

MongoDB is optional for local UI testing. If MongoDB is down, trip planning still works, but popular destinations will return an empty list.
