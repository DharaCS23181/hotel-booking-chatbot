from app.models import ChatRequest, ChatResponse, Location
from app.session_manager import get_session, update_session
from app.gemini_service import process_message, client as gemini_client
from app.google_maps_service import geocode_location, search_hotels_google

async def handle_chat(request: ChatRequest) -> ChatResponse:
    session = get_session(request.session_id)
    
    # 1. Process with Gemini
    extracted = process_message(request.message, session)
    
    # 2. Update Session State
    updates = extracted.model_dump(exclude_none=True)
    # Remove intent from updates as it's not part of the persistent session state
    if 'intent' in updates:
        del updates['intent']
    
    session = update_session(request.session_id, updates)
    
    # Check if Gemini failed completely
    if extracted.intent == "error":
        return ChatResponse(
            reply="Sorry, I am having trouble connecting to my AI service right now (API Key might be missing). Please try again later.",
            intent="error",
            entities=session.model_dump()
        )
        
    reply_msg = ""
    hotels = []
    missing_fields = []
    search_location = None

    # 3. Handle Hotel Search Intent
    if extracted.intent == "hotel_search":
        # We need at least a location to search
        if not session.location:
            missing_fields.append("location")
            reply_msg = "Where would you like to search for a hotel?"
        else:
            # Check if we need to geocode
            if not session.resolved_lat or not session.resolved_lon:
                lat, lon, display_name = await geocode_location(session.location)
                if isinstance(lat, str):
                    error_msg = "An error occurred with location services."
                    if lat == "LOCATION_NOT_FOUND":
                        error_msg = f"I couldn't find the location '{session.location}'. Please try another city, area, or landmark."
                    elif lat == "GOOGLE_AUTH_ERROR":
                        error_msg = "Authentication error with Google Maps API."
                    elif lat == "GOOGLE_QUOTA_ERROR":
                        error_msg = "Quota exceeded for Google Maps API."
                    elif lat == "GOOGLE_TIMEOUT":
                        error_msg = "Timeout connecting to Google Maps API."
                    elif lat == "GEOCODING_ERROR":
                        error_msg = "An error occurred while geocoding the location."
                    return ChatResponse(reply=error_msg, intent="error", entities=session.model_dump())

                if lat and lon:
                    session.resolved_lat = lat
                    session.resolved_lon = lon
                    session.resolved_location_name = display_name
                else:
                    return ChatResponse(
                        reply=f"I couldn't find the location '{session.location}' on the map. Please try another city, area, or landmark.",
                        intent="error",
                        entities=session.model_dump()
                    )
            
            # Perform Google Places Search
            hotels = await search_hotels_google(
                lat=session.resolved_lat, 
                lon=session.resolved_lon,
                requested_rating=session.hotel_rating
            )
            
            if isinstance(hotels, str):
                error_msg = "An error occurred fetching hotels."
                if hotels == "NO_RESULTS":
                    error_msg = f"No hotels found near {session.resolved_location_name or session.location}."
                elif hotels == "GOOGLE_AUTH_ERROR":
                    error_msg = "Authentication error with Google Places API."
                elif hotels == "GOOGLE_QUOTA_ERROR":
                    error_msg = "Quota exceeded for Google Places API."
                elif hotels == "PLACES_ERROR":
                    error_msg = "An error occurred fetching hotels."
                elif hotels == "GOOGLE_TIMEOUT":
                    error_msg = "Timeout connecting to Google Places API."
                return ChatResponse(reply=error_msg, intent="error", entities=session.model_dump())

            
            search_location = Location(
                latitude=session.resolved_lat,
                longitude=session.resolved_lon,
                name=session.resolved_location_name or session.location
            )
            
            if len(hotels) > 0:
                reply_msg = f"I found some accommodations near {session.resolved_location_name or session.location}."
                if session.budget:
                    reply_msg += f" Note: Check the hotel's current rate before booking to ensure it meets your budget of {session.budget} {session.currency or ''}."
                if session.hotel_rating:
                    reply_msg += f" I prioritized options matching your request."
            else:
                reply_msg = f"I couldn't find any mapped hotels near '{session.location}'. Try a nearby location or broader search."
    else:
        # General chat or greeting
        if not session.location:
            reply_msg = "Hello! I can help you find hotels. Where are you planning to go?"
        else:
            reply_msg = "I can continue helping you find a hotel. Would you like to narrow down your search by rating or budget?"
            
    return ChatResponse(
        reply=reply_msg,
        intent=extracted.intent,
        entities=session.model_dump(),
        missing_fields=missing_fields,
        hotels=hotels,
        search_location=search_location
    )
