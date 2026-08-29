import { useState } from 'react';
import HotelCard from './HotelCard';
import HotelMap from './HotelMap';
import { Map } from 'lucide-react';

export default function HotelResults({ hotels, searchLocation }) {
  const [showMap, setShowMap] = useState(false);
  const [selectedHotelId, setSelectedHotelId] = useState(null);

  if (!hotels || hotels.length === 0) return null;

  return (
    <div className="bg-bg-secondary rounded-xl border border-border-main shadow-sm overflow-hidden flex flex-col w-full">
      <div className="bg-bg-primary p-3 border-b border-border-main flex justify-between items-center">
        <h3 className="font-semibold text-text-primary">
          Found {hotels.length} nearby accommodations
        </h3>
        <button
          onClick={() => setShowMap(!showMap)}
          className="flex items-center gap-1.5 text-sm font-medium text-brand-red hover:text-indigo-800 bg-brand-red/10 hover:bg-brand-red/10 py-1.5 px-3 rounded-lg transition-colors"
        >
          <Map size={16} />
          {showMap ? 'Hide Map' : 'Show Map'}
        </button>
      </div>

      {showMap && searchLocation && (
        <div className="h-64 sm:h-80 w-full border-b border-border-main z-0 relative">
          <HotelMap 
            hotels={hotels} 
            searchLocation={searchLocation}
            selectedHotelId={selectedHotelId}
          />
        </div>
      )}

      <div className="p-2 sm:p-4 bg-bg-primary overflow-x-auto">
        <div className="flex gap-4 pb-2 snap-x">
          {hotels.map((hotel) => (
            <div key={hotel.osm_id} className="snap-start shrink-0 w-72 sm:w-80">
              <HotelCard 
                hotel={hotel} 
                isSelected={selectedHotelId === hotel.osm_id}
                onClick={() => {
                  setSelectedHotelId(hotel.osm_id);
                  if (!showMap) setShowMap(true);
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
