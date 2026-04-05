from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException
from pymongo.errors import PyMongoError

from app.db import get_database
from app.models.trip import ItineraryResponse, TripSearchRequest
from app.services.itinerary_service import build_itinerary

router = APIRouter(prefix="/trips", tags=["trips"])


@router.post("/plan", response_model=ItineraryResponse)
async def plan_trip(payload: TripSearchRequest) -> ItineraryResponse:
    if payload.travel_mode == "solo" and payload.group_size != 1:
        raise HTTPException(status_code=400, detail="Solo mode requires group_size=1")

    result = build_itinerary(
        destination=payload.destination,
        travel_mode=payload.travel_mode,
        group_size=payload.group_size,
        trip_days=payload.trip_days,
        interests=payload.interests,
    )

    db = get_database()
    try:
        await db.trip_searches.insert_one(
            {
                "destination": result.destination,
                "travel_mode": result.travel_mode,
                "group_size": result.group_size,
                "interests": payload.interests,
                "created_at": datetime.now(timezone.utc),
            }
        )
    except PyMongoError:
        # Keep planner available even if persistence is temporarily down.
        pass

    return result


@router.get("/popular")
async def popular_destinations(limit: int = 6) -> list[dict[str, int | str]]:
    db = get_database()
    pipeline = [
        {"$group": {"_id": "$destination", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": max(1, min(limit, 20))},
    ]

    rows: list[dict[str, int | str]] = []
    try:
        async for row in db.trip_searches.aggregate(pipeline):
            rows.append({"destination": row["_id"], "searches": int(row["count"])})
    except PyMongoError:
        return []

    return rows
