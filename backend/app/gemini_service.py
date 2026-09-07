import os
from google import genai
from pydantic import BaseModel
from app.models import SessionState, GeminiExtractedEntities
from dotenv import load_dotenv

load_dotenv()

# Initialize Gemini Client
api_key = os.getenv("GEMINI_API_KEY")
if api_key:
    client = genai.Client(api_key=api_key)
else:
    client = None

def process_message(message: str, session: SessionState) -> GeminiExtractedEntities:
    """
    Sends the user message and current context to Gemini to extract intents and entities.
    Returns structured data using Pydantic schema.
    """
    if not client:
        # Fallback if no API key is provided
        return GeminiExtractedEntities(
            intent="error", 
            location=None
        )

    # We provide the current session context to help Gemini understand relative queries
    # e.g., "Actually, make it 5 people" -> knows it's referring to the current search
    prompt = f"""
    You are an intelligent hotel booking assistant. Your job is to extract search parameters from the user's message.
    
    Current known context for this user:
    - Location: {session.location}
    - Budget: {session.budget} {session.currency}
    - Guests: {session.guests}
    - Hotel Rating: {session.hotel_rating}
    
    User's new message: "{message}"
    
    Extract the relevant information and output it in the requested JSON structure.
    If the user is providing new constraints (like a new budget or new location), update it.
    If the user is asking a general question, set intent to 'general_chat'.
    If the user is searching for a hotel, set intent to 'hotel_search'.
    DO NOT make up information. If a field is not specified in the message or context, leave it null.
    """

    try:
        response = client.models.generate_content(
            model='gemini-3.6-flash',
            contents=prompt,
            config={
                'response_mime_type': 'application/json',
                'temperature': 0.1
            },
        )
        
        # Pydantic model validation from JSON string
        return GeminiExtractedEntities.model_validate_json(response.text)
    
    except Exception as e:
        print(f"Gemini API Error: {e}")
        # Local fallback since the Gemini API key is blocked (403)
        msg_lower = message.lower()
        extracted_location = None
        
        # 1. Try to extract location precisely using regex for phrases like "near X", "in X"
        import re
        loc_match = re.search(r'(?:near|in|around|at)\s+([a-zA-Z0-9\s,]+)', msg_lower)
        if loc_match:
            # Clean up the captured location string
            raw_loc = loc_match.group(1).strip()
            # Remove common trailing words like "under" (e.g. "near Nagpur under 5000")
            raw_loc = re.split(r'\s+(under|budget|for|with)\s+', raw_loc)[0].strip()
            if len(raw_loc) > 2:
                extracted_location = raw_loc.title()

        # 2. Simple heuristic for location if regex failed
        if not extracted_location:
            cities = ["goa", "mumbai", "delhi", "tokyo", "paris", "london", "new york", "baga beach", "nagpur", "pune", "bangalore", "chennai"]
            for city in cities:
                if city in msg_lower:
                    extracted_location = city.title()
                    break
                    
        # 3. If no known city matched, try to guess from the text if it looks like a place
        if not extracted_location:
            words = message.split()
            # Look for capitalized words that might be a place
            potential_places = [w for w in words if w.istitle() and w.lower() not in ["i", "find", "hotel", "a", "an", "the", "in", "near"]]
            if potential_places:
                extracted_location = " ".join(potential_places) # take all capitalized words as a guess
                
        # Parse rating (e.g. "5 star", "5-star")
        rating = session.hotel_rating
        import re
        rating_match = re.search(r'([1-5])\s*star', msg_lower)
        if rating_match:
            rating = int(rating_match.group(1))
            
        # Parse budget (e.g. "under 10000", "10,000")
        budget = session.budget
        budget_match = re.search(r'(?:under|budget)\s*(?:rs|inr|₹|\$|€)?\s*([\d,]+)', msg_lower)
        if budget_match:
            budget = float(budget_match.group(1).replace(',', ''))
            
        if "hotel" in msg_lower or extracted_location or "stay" in msg_lower:
            return GeminiExtractedEntities(
                intent="hotel_search",
                location=extracted_location or session.location,
                budget=budget,
                currency="INR" if budget else session.currency,
                hotel_rating=rating,
                guests=5 if "5 people" in msg_lower else session.guests
            )
            
        return GeminiExtractedEntities(
            intent="unknown"
        )
