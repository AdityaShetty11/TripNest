from typing import Literal

from pydantic import BaseModel, Field


TravelMode = Literal["solo", "group"]


class StayOption(BaseModel):
    name: str
    type: str
    price_range: str
    why_it_is_good: str


class Place(BaseModel):
    name: str
    reason_to_visit: str


class FoodSpot(BaseModel):
    name: str
    signature_dish: str


class ItineraryDay(BaseModel):
    day: int
    morning: str
    afternoon: str
    evening: str


class ItineraryResponse(BaseModel):
    destination: str
    travel_mode: TravelMode
    group_size: int = Field(default=1, ge=1)
    best_stays: list[StayOption]
    must_visit_places: list[Place]
    best_food_options: list[FoodSpot]
    local_specialities: list[str]
    itinerary: list[ItineraryDay]


class TripSearchRequest(BaseModel):
    destination: str = Field(min_length=2, max_length=80)
    travel_mode: TravelMode = "solo"
    group_size: int = Field(default=1, ge=1, le=30)
    trip_days: int = Field(default=3, ge=1, le=14)
    interests: list[str] = Field(default_factory=list)
