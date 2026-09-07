from app.models import SessionState
from typing import Dict

# Simple in-memory storage for session context
# Note: In a production app, use Redis or a database.
sessions: Dict[str, SessionState] = {}

def get_session(session_id: str) -> SessionState:
    """Retrieve an existing session or create a new one."""
    if session_id not in sessions:
        sessions[session_id] = SessionState(session_id=session_id)
    return sessions[session_id]

def update_session(session_id: str, updates: dict) -> SessionState:
    """Update an existing session with new values (ignores None)."""
    session = get_session(session_id)
    
    # Check if location changes to invalidate geocoding cache
    if 'location' in updates and updates['location'] is not None:
        if updates['location'].lower() != (session.location or "").lower():
            session.resolved_lat = None
            session.resolved_lon = None
            session.resolved_location_name = None

    # Update only fields that are provided and not None
    for key, value in updates.items():
        if hasattr(session, key) and value is not None:
            setattr(session, key, value)
            
    return session
