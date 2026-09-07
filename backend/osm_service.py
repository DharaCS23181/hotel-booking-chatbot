import httpx
from typing import Tuple, Optional, List
from models import HotelInfo
import math

USER_AGENT = "HotelBookingChatbot/1.0 (contact: student.dev.bot.99@gmail.com)"

async def geocode_location(location_name: str) -> Tuple[Optional[float], Optional[float], Optional[str]]:
    """
    Uses Nominatim API to convert a location name to lat/lon coordinates.
    Returns (lat, lon, display_name)
    """
    url = "https://nominatim.openstreetmap.org/search"
    params = {
        "q": location_name,
        "format": "json",
        "limit": 1
    }
    headers = {
        "User-Agent": USER_AGENT
    }

    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(url, params=params, headers=headers, timeout=10.0)
            response.raise_for_status()
            data = response.json()
            
            if data and len(data) > 0:
                lat = float(data[0]["lat"])
                lon = float(data[0]["lon"])
                display_name = data[0]["display_name"]
                return lat, lon, display_name
            return None, None, None
    except Exception as e:
        print(f"Nominatim Geocoding Error: {e}")
        return None, None, None

def calculate_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate distance in meters using Haversine formula."""
    R = 6371e3
    phi1 = lat1 * math.pi / 180
    phi2 = lat2 * math.pi / 180
    delta_phi = (lat2 - lat1) * math.pi / 180
    delta_lambda = (lon2 - lon1) * math.pi / 180

    a = math.sin(delta_phi/2) * math.sin(delta_phi/2) + \
        math.cos(phi1) * math.cos(phi2) * \
        math.sin(delta_lambda/2) * math.sin(delta_lambda/2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))

    return R * c

async def search_hotels_overpass(lat: float, lon: float, radius: int = 5000, requested_rating: Optional[int] = None) -> List[HotelInfo]:
    """
    Searches for accommodation around lat/lon using Overpass API.
    """
    # Overpass QL to find tourism=hotel, hostel, motel, guest_house
    overpass_urls = [
        "https://overpass-api.de/api/interpreter",
        "https://overpass.kumi.systems/api/interpreter",
        "https://lz4.overpass-api.de/api/interpreter"
    ]
    
    query = f"""
    [out:json][timeout:25];
    (
      node["tourism"="hotel"](around:{radius},{lat},{lon});
      way["tourism"="hotel"](around:{radius},{lat},{lon});
      node["tourism"="guest_house"](around:{radius},{lat},{lon});
      way["tourism"="guest_house"](around:{radius},{lat},{lon});
      node["tourism"="hostel"](around:{radius},{lat},{lon});
      way["tourism"="hostel"](around:{radius},{lat},{lon});
    );
    out center;
    """

    data = None
    headers = {
        "User-Agent": USER_AGENT,
        "Accept": "application/json"
    }
    
    for url in overpass_urls:
        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(url, data={"data": query}, headers=headers, timeout=15.0)
                response.raise_for_status()
                data = response.json()
                break
        except Exception as e:
            print(f"Overpass API Error with {url}: {e}")
            continue
            
    if not data:
        return []
        
    try:
        if data:
            hotels = []
            for element in data.get("elements", []):
                tags = element.get("tags", {})
                
                # Skip if no name
                if "name" not in tags:
                    continue
                    
                # Determine coordinates (nodes have lat/lon, ways have center lat/lon)
                item_lat = element.get("lat") or element.get("center", {}).get("lat")
                item_lon = element.get("lon") or element.get("center", {}).get("lon")
                
                if not item_lat or not item_lon:
                    continue
                    
                # Extract rating if available
                stars = None
                if "stars" in tags:
                    try:
                        stars = int(tags["stars"].strip()[0]) # Try to parse "4", "4S", etc.
                    except (ValueError, IndexError):
                        pass

                # Calculate distance
                dist = calculate_distance(lat, lon, item_lat, item_lon)
                
                osm_type = element.get("type", "node")
                osm_id = str(element.get("id", ""))
                
                # Construct address using a wider range of OSM tags
                city = tags.get("addr:city", tags.get("is_in:city", tags.get("addr:district", "")))
                street = tags.get("addr:street", tags.get("addr:place", tags.get("addr:suburb", "")))
                housenumber = tags.get("addr:housenumber", "")
                full_addr = tags.get("addr:full", "")
                
                if full_addr:
                    address = full_addr
                else:
                    address_parts = [p for p in [housenumber, street, city] if p]
                    # If we really have nothing, provide a nicer fallback than "unavailable"
                    address = ", ".join(address_parts) if address_parts else "See map for exact location"

                hotel = HotelInfo(
                    name=tags.get("name"),
                    type=tags.get("tourism", "accommodation"),
                    latitude=item_lat,
                    longitude=item_lon,
                    address=address,
                    city=city,
                    postcode=tags.get("addr:postcode"),
                    stars=stars,
                    phone=tags.get("phone", tags.get("contact:phone")),
                    website=tags.get("website", tags.get("contact:website")),
                    osm_id=osm_id,
                    osm_type=osm_type,
                    maps_url=f"https://www.openstreetmap.org/{osm_type}/{osm_id}",
                    distance_meters=dist
                )
                hotels.append(hotel)
            
            # Simple Deterministic Ranking
            # 1. Exact rating match (if requested)
            # 2. Hotel type (hotel > guest_house > hostel)
            # 3. Distance
            
            def rank_score(h: HotelInfo):
                score = 0
                if requested_rating and h.stars == requested_rating:
                    score += 10000
                elif requested_rating and h.stars:
                    # Penalize difference in stars
                    score -= abs(requested_rating - h.stars) * 1000
                
                if h.type == "hotel":
                    score += 500
                elif h.type == "guest_house":
                    score += 300
                    
                # Subtract distance so closer is better
                score -= h.distance_meters if h.distance_meters else 0
                return score
                
            hotels.sort(key=rank_score, reverse=True)
            
            # Return top 15 results to not overwhelm UI
            return hotels[:15]
            
    except Exception as e:
        print(f"Overpass API Error: {e}")
        return []
