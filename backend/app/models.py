from pydantic import BaseModel, Field
from typing import List, Optional, Any

class ChatRequest(BaseModel):
    session_id: str
    message: str

class Location(BaseModel):
    latitude: float
    longitude: float
    name: str

class GeminiExtractedEntities(BaseModel):
    intent: str = Field(description="The primary intent of the user, e.g., 'hotel_search', 'greeting', 'unknown'")
    location: Optional[str] = Field(None, description="The name of the location or city to search for hotels, e.g. 'Goa', 'Mumbai'")
    check_in: Optional[str] = Field(None, description="Check-in date if specified")
    check_out: Optional[str] = Field(None, description="Check-out date if specified")
    guests: Optional[int] = Field(None, description="Total number of guests")
    adults: Optional[int] = Field(None, description="Number of adults")
    children: Optional[int] = Field(None, description="Number of children")
    budget: Optional[float] = Field(None, description="Budget amount, if any")
    currency: Optional[str] = Field(None, description="Currency code (e.g. INR, USD), if budget is provided")
    hotel_rating: Optional[int] = Field(None, description="Requested star rating (e.g., 4, 5)")
    amenities: List[str] = Field(default_factory=list, description="List of amenities requested (e.g. 'pool', 'wifi')")
    search_keywords: List[str] = Field(default_factory=list, description="Additional search keywords")

class SessionState(BaseModel):
    session_id: str
    # Context accumulated over time
    location: Optional[str] = None
    check_in: Optional[str] = None
    check_out: Optional[str] = None
    guests: Optional[int] = None
    adults: Optional[int] = None
    children: Optional[int] = None
    budget: Optional[float] = None
    currency: Optional[str] = None
    hotel_rating: Optional[int] = None
    amenities: List[str] = []
    
    # Internal state to hold geocoded coordinates
    resolved_lat: Optional[float] = None
    resolved_lon: Optional[float] = None
    resolved_location_name: Optional[str] = None

class HotelInfo(BaseModel):
    name: str
    type: str = "hotel"
    latitude: float
    longitude: float
    address: str
    city: str
    postcode: Optional[str] = None
    stars: Optional[int] = None
    phone: Optional[str] = None
    website: Optional[str] = None
    osm_id: str
    osm_type: str
    maps_url: str
    distance_meters: Optional[float] = None
    user_rating: Optional[float] = None
    price: str = "Price unavailable"
    availability: str = "Live availability unavailable"

class ChatResponse(BaseModel):
    reply: str
    intent: str
    entities: dict
    missing_fields: List[str] = []
    hotels: List[HotelInfo] = []
    search_location: Optional[Location] = None
