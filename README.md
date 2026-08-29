# Hotel Booking Chatbot

A complete, working web-based Hotel Booking Chatbot using NLP. This project allows users to search for hotels dynamically using natural language, processes intents using the Google Gemini API, and discovers real accommodations worldwide using free OpenStreetMap services (Nominatim and Overpass API).

## Features
- **Natural Language Understanding**: Powered by Google Gemini to extract locations, budgets, dates, and other preferences.
- **Dynamic Global Search**: Search for hotels in any location worldwide.
- **Free Map Integration**: Uses Leaflet and OpenStreetMap for interactive maps, without requiring a Google Maps API key or billing.
- **Real Hotel Data**: Fetches live OSM `tourism=hotel/hostel/motel` data.
- **Context Retention**: Remembers constraints across multi-turn conversations (e.g. "Find hotels in Goa" -> "Make it under ₹5000" -> "For 4 people").
- **Responsive UI**: Premium, modern interface built with React, Tailwind CSS, and Lucide icons.

## Prerequisites
- Node.js (v18+)
- Python (3.9+)
- A [Google Gemini API Key](https://aistudio.google.com/) (Free tier available)

## Setup & Installation

### 1. Backend Setup (FastAPI)
1. Open a terminal and navigate to the `backend` folder:
   ```bash
   cd hotel-booking-chatbot/backend
   ```
2. Create and activate a virtual environment:
   ```bash
   # Windows
   python -m venv venv
   .\venv\Scripts\activate
   
   # macOS/Linux
   python3 -m venv venv
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Configure Environment Variables:
   - Rename `.env.example` to `.env`
   - Add your Gemini API key:
     ```env
     GEMINI_API_KEY=your_actual_key_here
     ```
5. Run the backend server:
   ```bash
   uvicorn main:app --reload --port 8000
   ```
   The API will be available at `http://localhost:8000`

### 2. Frontend Setup (React/Vite)
1. Open a new terminal and navigate to the `frontend` folder:
   ```bash
   cd hotel-booking-chatbot/frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. (Optional) Configure Environment Variables:
   - Rename `.env.example` to `.env` if your backend is running on a different port.
4. Run the frontend development server:
   ```bash
   npm run dev
   ```
   The UI will be available at `http://localhost:5173`

## Example Queries to Try
- "Find me a hotel in Tokyo"
- "Show 4-star hotels near Central Park, New York"
- "I need a place to stay in Paris under €200"
- "Actually, make it for 4 people"

## Important Notes & Limitations
- **No Database**: This app uses an in-memory session manager. Restarting the backend will clear active chat histories.
- **Prices & Availability**: OpenStreetMap does not reliably provide live room prices or real-time availability. The chatbot acts as a discovery tool, respecting your budget intent but explicitly reminding you to check real prices before booking.
- **Rate Limits**: The app uses public APIs (Nominatim & Overpass). Excessive repeated searches might temporarily rate-limit your IP.
