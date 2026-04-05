from app.models.trip import FoodSpot, ItineraryDay, ItineraryResponse, Place, StayOption, TravelMode


def _solo_stays(destination: str) -> list[StayOption]:
    return [
        StayOption(
            name=f"Nomad Nest {destination}",
            type="Hostel",
            price_range="$",
            why_it_is_good="Great for meeting other solo travelers and joining city walks.",
        ),
        StayOption(
            name=f"Urban Pod {destination}",
            type="Capsule Hotel",
            price_range="$$",
            why_it_is_good="Safe central location with clean private pods and 24x7 support.",
        ),
        StayOption(
            name=f"Studio Stay {destination}",
            type="Boutique Studio",
            price_range="$$$",
            why_it_is_good="Comfortable private setup for remote work and quiet evenings.",
        ),
    ]


def _group_stays(destination: str) -> list[StayOption]:
    return [
        StayOption(
            name=f"Friends Hub {destination}",
            type="Serviced Apartment",
            price_range="$$",
            why_it_is_good="Multiple rooms, common lounge, and kitchen for group bonding.",
        ),
        StayOption(
            name=f"Skyline Suites {destination}",
            type="Family Hotel",
            price_range="$$$",
            why_it_is_good="Spacious rooms, airport transfer, and ideal for 4-8 people.",
        ),
        StayOption(
            name=f"The Courtyard Villa {destination}",
            type="Vacation Rental",
            price_range="$$$$",
            why_it_is_good="Private villa experience with shared activities and privacy.",
        ),
    ]


def _must_visit(destination: str) -> list[Place]:
    return [
        Place(name=f"Old Quarter of {destination}", reason_to_visit="Historic architecture and local street life."),
        Place(name=f"{destination} Waterfront", reason_to_visit="Sunset views and evening cultural performances."),
        Place(name=f"Central Market of {destination}", reason_to_visit="Best place for local crafts and quick bites."),
        Place(name=f"City Museum", reason_to_visit="Context on history, people, and traditions."),
    ]


def _food(destination: str) -> list[FoodSpot]:
    return [
        FoodSpot(name=f"Home Plate {destination}", signature_dish="Local seasonal thali"),
        FoodSpot(name=f"Spice Trail {destination}", signature_dish="Chef-curated regional tasting menu"),
        FoodSpot(name=f"Sunset Grill {destination}", signature_dish="Fresh seafood or farm platter"),
        FoodSpot(name=f"Night Bazaar Lane", signature_dish="Street snack sampler"),
    ]


def _local_specialities(interests: list[str]) -> list[str]:
    base = [
        "Traditional handicrafts",
        "Seasonal local festivals",
        "Morning farmers market",
        "Regional sweets and baked goods",
    ]
    if "adventure" in [i.lower() for i in interests]:
        base.append("Guided outdoor trails and hidden viewpoints")
    if "culture" in [i.lower() for i in interests]:
        base.append("Local storytelling and folk art sessions")
    return base


def _build_day_plan(day: int, destination: str, mode: TravelMode) -> ItineraryDay:
    if mode == "solo":
        return ItineraryDay(
            day=day,
            morning=f"Explore a calm neighborhood cafe and walk tour in {destination}.",
            afternoon="Visit key heritage site and lunch at a local recommended spot.",
            evening="Join a social event, live music venue, or guided food walk.",
        )

    return ItineraryDay(
        day=day,
        morning=f"Group breakfast followed by a landmark visit in {destination}.",
        afternoon="Shared activity like boating, museum trail, or local workshop.",
        evening="Dinner reservation and waterfront or rooftop hangout.",
    )


def build_itinerary(
    destination: str,
    travel_mode: TravelMode,
    group_size: int,
    trip_days: int,
    interests: list[str],
) -> ItineraryResponse:
    stays = _solo_stays(destination) if travel_mode == "solo" else _group_stays(destination)
    itinerary = [_build_day_plan(day, destination, travel_mode) for day in range(1, trip_days + 1)]

    return ItineraryResponse(
        destination=destination.title(),
        travel_mode=travel_mode,
        group_size=group_size,
        best_stays=stays,
        must_visit_places=_must_visit(destination.title()),
        best_food_options=_food(destination.title()),
        local_specialities=_local_specialities(interests),
        itinerary=itinerary,
    )
