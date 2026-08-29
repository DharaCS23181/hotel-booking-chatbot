import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search, Map as MapIcon, SlidersHorizontal, Loader2, MapPin } from 'lucide-react';
import HotelCard from '../components/HotelCard';

export default function HotelsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchedLocation, setSearchedLocation] = useState('');

  // Extract query from URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get('q');
    if (q) {
      setSearchQuery(q);
      fetchHotels(q);
    }
  }, [location.search]);

  const fetchHotels = async (query) => {
    setLoading(true);
    setSearchedLocation(query);
    
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const response = await fetch(`${apiUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: 'hotels_page_' + Math.random().toString(36).substring(7),
          message: `Find hotels in ${query}`
        })
      });

      if (response.ok) {
        const data = await response.json();
        setHotels(data.hotels || []);
      }
    } catch (error) {
      console.error('Error fetching hotels:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/hotels?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleHotelClick = (hotel) => {
    // Navigate to details page and pass the hotel object via state since we have no DB to fetch it by ID
    navigate(`/hotels/${hotel.osm_id}`, { state: { hotel } });
  };

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-bg-primary">
      {/* Top Bar with Search and Filters */}
      <div className="bg-bg-secondary border-b border-border-main p-4 sticky top-16 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row gap-4 items-center justify-between">
          
          <form onSubmit={handleSearch} className="relative w-full sm:w-96 flex">
            <input
              type="text"
              placeholder="Search destinations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-border-main rounded-l-lg focus:ring-2 focus:ring-brand-red focus:outline-none"
            />
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-text-secondary" />
            <button type="submit" className="bg-brand-red-cta text-white px-4 py-2 rounded-r-lg font-medium hover:bg-brand-red-hover transition-colors">
              Search
            </button>
          </form>

          <div className="flex gap-2 w-full sm:w-auto overflow-x-auto no-scrollbar">
            <button className="flex items-center gap-2 px-4 py-2 bg-bg-secondary border border-border-main rounded-lg text-sm font-medium text-text-primary hover:bg-bg-elevated whitespace-nowrap">
              <SlidersHorizontal className="h-4 w-4" />
              Filters
            </button>
            <button onClick={() => navigate('/explore')} className="flex items-center gap-2 px-4 py-2 bg-bg-secondary border border-border-main rounded-lg text-sm font-medium text-text-primary hover:bg-bg-elevated whitespace-nowrap">
              <MapIcon className="h-4 w-4" />
              Map View
            </button>
          </div>
        </div>
      </div>

      {/* Results Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {searchedLocation && (
          <h1 className="text-2xl font-bold text-text-primary mb-6">
            Hotels in {searchedLocation}
          </h1>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-text-secondary">
            <Loader2 className="h-10 w-10 animate-spin text-brand-red mb-4" />
            <p>Searching for the best stays...</p>
          </div>
        ) : hotels.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {hotels.map((hotel, idx) => (
              <div key={idx} className="cursor-pointer" onClick={() => handleHotelClick(hotel)}>
                <HotelCard hotel={hotel} />
              </div>
            ))}
          </div>
        ) : searchedLocation ? (
          <div className="text-center py-20 bg-bg-secondary rounded-xl border border-border-main">
            <MapPin className="h-12 w-12 text-text-secondary mx-auto mb-4" />
            <h3 className="text-lg font-medium text-text-primary">No hotels found</h3>
            <p className="text-text-secondary mt-2">Try searching for a different location.</p>
          </div>
        ) : (
          <div className="text-center py-20 bg-bg-secondary rounded-xl border border-border-main shadow-sm">
            <Search className="h-12 w-12 text-brand-red/40 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-text-primary">Where are you going?</h3>
            <p className="text-text-secondary mt-2">Enter a destination above to see available hotels.</p>
          </div>
        )}
      </div>
    </div>
  );
}
