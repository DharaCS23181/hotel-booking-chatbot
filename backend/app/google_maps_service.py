import os
import httpx
from typing import Tuple, Optional, List
from app.models import HotelInfo

USER_AGENT = "HotelBookingChatbot/1.0"
GOOGLE_MAPS_API_KEY = os.getenv("GOOGLE_MAPS_API_KEY")

async def geocode_location(location_name: str) -> Tuple[Optional[float], Optional[float], Optional[str]]:
    if not GOOGLE_MAPS_API_KEY:
        print("GOOGLE_MAPS_API_KEY is not set.")
        return None, None, None

    url = "https://maps.googleapis.com/maps/api/geocode/json"
    params = {
        "address": location_name,
        "key": GOOGLE_MAPS_API_KEY
    }
    
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(url, params=params, timeout=10.0)
            if response.status_code == 403:
                return "GOOGLE_AUTH_ERROR", None, None
            if response.status_code == 429:
                return "GOOGLE_QUOTA_ERROR", None, None
            
            response.raise_for_status()
            data = response.json()
            
            if data.get("status") == "ZERO_RESULTS":
                return "LOCATION_NOT_FOUND", None, None
            if data.get("status") == "REQUEST_DENIED":
                return "GOOGLE_AUTH_ERROR", None, None
            if data.get("status") == "OVER_QUERY_LIMIT":
                return "GOOGLE_QUOTA_ERROR", None, None
            if data.get("status") == "OK" and len(data.get("results", [])) > 0:
                result = data["results"][0]
                lat = result["geometry"]["location"]["lat"]
                lon = result["geometry"]["location"]["lng"]
                display_name = result.get("formatted_address")
                return lat, lon, display_name
            else:
                return "GEOCODING_ERROR", None, None
    except httpx.TimeoutException:
        return "GOOGLE_TIMEOUT", None, None
    except Exception as e:
        print(f"Google Geocoding Error: {e}")
        return "GEOCODING_ERROR", None, None

async def search_hotels_google(lat: float, lon: float, radius: int = 5000, requested_rating: Optional[int] = None) -> List[HotelInfo]:
    if not GOOGLE_MAPS_API_KEY:
        print("GOOGLE_MAPS_API_KEY is not set.")
        return []

    url = "https://maps.googleapis.com/maps/api/place/nearbysearch/json"
    params = {
        "location": f"{lat},{lon}",
        "radius": radius,
        "type": "lodging",
        "key": GOOGLE_MAPS_API_KEY
    }
    
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(url, params=params, timeout=15.0)
            if response.status_code == 403:
                return "GOOGLE_AUTH_ERROR"
            if response.status_code == 429:
                return "GOOGLE_QUOTA_ERROR"
                
            response.raise_for_status()
            data = response.json()
            
            if data.get("status") == "ZERO_RESULTS":
                return "NO_RESULTS"
            if data.get("status") == "REQUEST_DENIED":
                return "GOOGLE_AUTH_ERROR"
            if data.get("status") == "OVER_QUERY_LIMIT":
                return "GOOGLE_QUOTA_ERROR"
            if data.get("status") != "OK":
                return "PLACES_ERROR"
                
            hotels = []
            for result in data.get("results", []):
                item_lat = result["geometry"]["location"]["lat"]
                item_lon = result["geometry"]["location"]["lng"]
                
                # Google Maps rating is an average user rating, NOT star category.
                # Do NOT convert to star category.
                user_rating = result.get("rating")
                
                hotel = HotelInfo(
                    name=result.get("name"),
                    type="hotel",
                    latitude=item_lat,
                    longitude=item_lon,
                    address=result.get("vicinity") or "",
                    city="", # Simplified for now
                    postcode="",
                    stars=None, # DO NOT invent hotel stars
                    phone="", # Need details API for phone/website
                    website="",
                    osm_id=result.get("place_id"), # Storing place_id in osm_id for convenience
                    osm_type="google_place",
                    maps_url=f"https://www.google.com/maps/place/?q=place_id:{result.get('place_id')}",
                    distance_meters=None,
                    user_rating=user_rating,
                    price="Price unavailable",
                    availability="Live availability unavailable"
                )
                hotels.append(hotel)
            
            return hotels[:15]
    except httpx.TimeoutException:
        return "GOOGLE_TIMEOUT"
    except Exception as e:
        print(f"Google Places Error: {e}")
        return "PLACES_ERROR"
