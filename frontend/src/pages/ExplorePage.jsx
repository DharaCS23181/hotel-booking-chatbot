import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search, MapPin, Loader2 } from 'lucide-react';
import HotelMap from '../components/HotelMap';
import HotelCard from '../components/HotelCard';

export default function ExplorePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [hotels, setHotels] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchLocationData, setSearchLocationData] = useState(null);

  // If a user comes with a ?q= query, fetch hotels
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get('q');
    if (q) {
      setSearchQuery(q);
      fetchMapData(q);
    }
  }, [location.search]);

  const fetchMapData = async (query) => {
    setLoading(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const response = await fetch(`${apiUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: 'explore_page_' + Math.random().toString(36).substring(7),
          message: `Find hotels in ${query}`
        })
      });

      if (response.ok) {
        const data = await response.json();
        setHotels(data.hotels || []);
        if (data.search_location) {
          setSearchLocationData(data.search_location);
        } else if (data.hotels && data.hotels.length > 0) {
          setSearchLocationData({ latitude: data.hotels[0].latitude, longitude: data.hotels[0].longitude });
        }
      }
    } catch (error) {
      console.error('Error fetching map data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/explore?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleHotelClick = (hotel) => {
    navigate(`/hotels/${hotel.osm_id}`, { state: { hotel } });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] relative bg-bg-elevated">
      
      {/* Floating Search Bar */}
      <div className="absolute top-4 left-0 right-0 z-[1000] px-4 pointer-events-none">
        <div className="max-w-2xl mx-auto pointer-events-auto shadow-lg rounded-xl overflow-hidden">
          <form onSubmit={handleSearch} className="relative flex bg-bg-secondary/95 backdrop-blur">
            <input
              type="text"
              placeholder="Search area (e.g. Goa, Mumbai...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 focus:outline-none text-text-primary font-medium bg-transparent text-text-primary"
            />
            <MapPin className="absolute left-4 top-3.5 h-5 w-5 text-brand-red" />
            <button type="submit" disabled={loading} className="bg-brand-red-cta hover:bg-brand-red-hover text-white px-6 py-3.5 font-medium transition-colors flex items-center justify-center min-w-[100px]">
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Search Area"}
            </button>
          </form>
        </div>
      </div>

      {/* Map Layer */}
      <div className="flex-1 w-full z-0">
        <HotelMap 
          hotels={hotels} 
          searchLocation={searchLocationData}
          selectedHotelId={null} 
        />
      </div>

      {/* Responsive bottom sheet for hotel cards (only visible if hotels exist) */}
      {hotels.length > 0 && (
        <div className="absolute bottom-0 left-0 right-0 z-[1000] bg-bg-secondary/95 backdrop-blur-md border-t border-border-main shadow-[0_-10px_40px_rgba(0,0,0,0.5)] p-4 max-h-[40vh] overflow-y-auto">
          <div className="max-w-7xl mx-auto">
            <h3 className="font-bold text-text-primary mb-4 flex items-center gap-2">
              <span className="bg-brand-red/10 text-brand-red px-2 py-0.5 rounded-full text-xs">{hotels.length}</span>
              Hotels near {searchQuery}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pb-4">
              {hotels.map((hotel, idx) => (
                <div key={idx} className="cursor-pointer" onClick={() => handleHotelClick(hotel)}>
                  <HotelCard hotel={hotel} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Empty State when no search is active or no hotels found */}
      {hotels.length === 0 && !loading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
          <div className="bg-bg-secondary/90 backdrop-blur px-8 py-6 rounded-2xl shadow-xl text-center pointer-events-auto border border-border-main/50 max-w-sm">
            <MapPin className="h-12 w-12 text-brand-red/60 mx-auto mb-3" />
            {searchLocationData ? (
              <>
                <h2 className="text-xl font-bold text-text-primary mb-2">No Hotels Found</h2>
                <p className="text-text-secondary text-sm">We couldn't find any hotels near "{searchQuery}". Try zooming out or searching another area.</p>
              </>
            ) : (
              <>
                <h2 className="text-xl font-bold text-text-primary mb-2">Explore the Map</h2>
                <p className="text-text-secondary text-sm">Use the search bar above to find hotels in any city or area.</p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
