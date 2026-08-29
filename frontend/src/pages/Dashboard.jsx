import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, MessageSquare, Clock, Calendar, Users, Info } from 'lucide-react';
import { getRecentSearches, addRecentSearch } from '../utils/storage';

export default function Dashboard() {
  const navigate = useNavigate();
  const [location, setLocation] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState('2 Guests, 1 Room');
  const [recentSearches, setRecentSearches] = useState([]);

  useEffect(() => {
    setRecentSearches(getRecentSearches());
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!location.trim()) return;
    
    addRecentSearch(location);
    
    let query = `Find a hotel in ${location}`;
    if (checkIn && checkOut) {
      query += ` from ${checkIn} to ${checkOut}`;
    } else if (checkIn) {
      query += ` from ${checkIn}`;
    }
    query += ` for ${guests}`;
    
    navigate(`/chat?q=${encodeURIComponent(query)}`);
  };

  const handleRecentClick = (search) => {
    const query = `Hotels in ${search}`;
    navigate(`/chat?q=${encodeURIComponent(query)}`);
  };

  return (
    <div className="relative min-h-[calc(100vh-68px)] flex flex-col justify-end pb-8">
      
      {/* 100vh Full Screen Background Image */}
      <div 
        className="absolute inset-0 w-full h-full bg-cover bg-center z-0 fixed"
        style={{ backgroundImage: "url('/hero-bg.png')" }}
      >
        {/* Subtle overlays to maintain contrast without hiding the beautiful image */}
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
      </div>

      {/* Main Content Floating Over Image */}
      <div className="relative z-10 max-w-[1500px] w-full mx-auto px-4 sm:px-6 lg:px-8 mt-auto pt-20">
        
        {/* Hero Text */}
        <div className="mb-6">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white mb-3 drop-shadow-lg">
            Find your perfect stay.
          </h1>
          <p className="text-lg text-white/90 max-w-xl drop-shadow-md font-medium">
            Discover luxury hotels that match your destination, budget, and exact preferences seamlessly.
          </p>
        </div>

        {/* Elevated Search Card (Glassmorphic) */}
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-2xl p-4 sm:p-5 mb-6 border border-white/20">
          <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-3 lg:gap-4 items-end">
            <div className="flex-1 w-full">
              <label className="block text-[10px] font-bold text-white/80 tracking-wider mb-1.5 uppercase">Where to?</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-5 w-5 text-white/60" />
                <input
                  type="text"
                  placeholder="City, area, or landmark"
                  className="pl-10 w-full p-2.5 text-base bg-white/5 border border-white/20 text-white rounded-xl focus:ring-2 focus:ring-brand-red focus:border-brand-red placeholder-white/60 outline-none transition-all backdrop-blur-md"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </div>
            
            <div className="w-full md:w-40 hidden md:block">
              <label className="block text-[10px] font-bold text-white/80 tracking-wider mb-1.5 uppercase">Check-in</label>
              <div className="relative flex items-center">
                <Calendar className="absolute left-3 h-5 w-5 text-white/70 pointer-events-none" />
                <input 
                  type="date" 
                  className="pl-10 w-full p-2.5 text-base bg-white/5 border border-white/20 text-white rounded-xl focus:ring-2 focus:ring-brand-red focus:border-brand-red outline-none transition-all backdrop-blur-md [&::-webkit-calendar-picker-indicator]:invert"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                />
              </div>
            </div>

            <div className="w-full md:w-40 hidden md:block">
              <label className="block text-[10px] font-bold text-white/80 tracking-wider mb-1.5 uppercase">Check-out</label>
              <div className="relative flex items-center">
                <Calendar className="absolute left-3 h-5 w-5 text-white/70 pointer-events-none" />
                <input 
                  type="date" 
                  className="pl-10 w-full p-2.5 text-base bg-white/5 border border-white/20 text-white rounded-xl focus:ring-2 focus:ring-brand-red focus:border-brand-red outline-none transition-all backdrop-blur-md [&::-webkit-calendar-picker-indicator]:invert"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                />
              </div>
            </div>

            <div className="w-full md:w-52">
              <label className="block text-[10px] font-bold text-white/80 tracking-wider mb-1.5 uppercase">Guests & Rooms</label>
              <div className="relative">
                <Users className="absolute left-3 top-3 h-5 w-5 text-white/70" />
                <select 
                  className="pl-10 w-full p-2.5 text-base bg-white/5 border border-white/20 text-white rounded-xl focus:ring-2 focus:ring-brand-red focus:border-brand-red outline-none appearance-none backdrop-blur-md"
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                >
                  <option className="bg-black text-white">1 Guest, 1 Room</option>
                  <option className="bg-black text-white">2 Guests, 1 Room</option>
                  <option className="bg-black text-white">4 Guests, 2 Rooms</option>
                  <option className="bg-black text-white">Family (4+)</option>
                </select>
              </div>
            </div>

            <button 
              type="submit"
              className="w-full md:w-32 bg-brand-red-cta text-white p-2.5 rounded-xl hover:bg-brand-red-hover transition-colors text-base font-bold flex items-center justify-center gap-2 h-[46px] shadow-lg shadow-brand-red/20 hover:shadow-brand-red/40"
            >
              Search
            </button>
          </form>
        </div>

        {/* Dense 2-Column Layout (Glassmorphic) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
          
          {/* Recent Searches (32%) */}
          <div className="lg:col-span-4">
            <div className="flex justify-between items-center mb-2">
              <h2 className="text-sm font-bold text-white drop-shadow-md">Recent Searches</h2>
              {recentSearches.length > 0 && (
                <button 
                  onClick={() => { localStorage.removeItem('staygenie_recent_searches'); setRecentSearches([]); }}
                  className="text-[10px] text-white/60 hover:text-white uppercase font-bold"
                >
                  Clear all
                </button>
              )}
            </div>
            
            <div className="bg-white/5 backdrop-blur-xl rounded-xl border border-white/20 overflow-hidden h-[120px]">
              {recentSearches.length > 0 ? (
                <ul className="divide-y divide-white/10 h-full overflow-y-auto no-scrollbar">
                  {recentSearches.map((search, idx) => (
                    <li key={idx}>
                      <button 
                        onClick={() => handleRecentClick(search)}
                        className="w-full text-left px-4 py-2.5 hover:bg-white/10 transition-colors flex justify-between items-center group"
                      >
                        <div className="flex items-center gap-3">
                          <Clock className="h-3 w-3 text-white/50" />
                          <div>
                            <p className="text-sm font-semibold text-white">{search}</p>
                            <p className="text-[10px] text-white/60 mt-0.5">Previous search</p>
                          </div>
                        </div>
                        <span className="text-white/30 group-hover:text-brand-red transition-colors text-lg leading-none">›</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="h-full flex items-center justify-center">
                  <p className="text-white/50 text-sm font-medium">No recent searches yet.</p>
                </div>
              )}
            </div>
          </div>

          {/* Popular Destinations (68%) */}
          <div className="lg:col-span-8">
            <div className="flex justify-between items-center mb-2">
              <h2 className="text-sm font-bold text-white drop-shadow-md">Popular Destinations</h2>
              <div className="flex gap-2">
                 <button onClick={() => navigate('/chat')} className="text-[10px] text-white/90 hover:text-white uppercase font-bold bg-white/10 px-3 py-1 rounded-full border border-white/20 hover:bg-white/20 transition-all backdrop-blur-xl shadow-sm">Ask AI</button>
                 <button onClick={() => navigate('/explore')} className="text-[10px] text-white/90 hover:text-white uppercase font-bold bg-white/10 px-3 py-1 rounded-full border border-white/20 hover:bg-white/20 transition-all backdrop-blur-xl shadow-sm">Map</button>
              </div>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 h-[120px]">
              {['Goa, India', 'Mumbai, India', 'Bali, Indonesia', 'Dubai, UAE'].map((city) => (
                <div 
                  key={city}
                  onClick={() => handleRecentClick(city)}
                  className="bg-white/5 backdrop-blur-xl p-3 rounded-xl border border-white/20 cursor-pointer hover:bg-white/10 hover:border-brand-red/50 transition-all group flex flex-col justify-center items-center text-center gap-2 h-full shadow-sm"
                >
                  <div className="w-8 h-8 rounded-full bg-brand-red/20 flex items-center justify-center flex-shrink-0 group-hover:bg-brand-red/40 transition-colors">
                    <MapPin className="h-4 w-4 text-brand-red-cta" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white group-hover:text-white transition-colors">{city}</h3>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>



    </div>
  );
}
