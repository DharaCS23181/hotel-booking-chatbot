import { ExternalLink, MapPin, Star, Building2, Phone } from 'lucide-react';

export default function HotelCard({ hotel, onClick, isSelected }) {
  const getDistanceText = (meters) => {
    if (!meters) return null;
    if (meters < 1000) return `${Math.round(meters)} m from search location`;
    return `${(meters / 1000).toFixed(1)} km from search location`;
  };

  const renderStars = (stars) => {
    if (!stars) return null;
    return (
      <div className="flex items-center text-[#F59E0B]">
        {[...Array(stars)].map((_, i) => (
          <Star key={i} size={14} fill="currentColor" />
        ))}
      </div>
    );
  };

  const getTypeLabel = (type) => {
    const types = {
      hotel: "Hotel",
      guest_house: "Guest House",
      hostel: "Hostel",
      motel: "Motel"
    };
    return types[type] || "Accommodation";
  };

  return (
    <div 
      onClick={onClick}
      className={`bg-bg-secondary rounded-xl border ${isSelected ? 'border-indigo-500 ring-1 ring-indigo-500 shadow-md' : 'border-border-main hover:border-indigo-300 hover:shadow-md'} p-4 h-full flex flex-col transition-all cursor-pointer`}
    >
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-bold text-text-primary line-clamp-1 flex-1 pr-2" title={hotel.name}>
          {hotel.name}
        </h4>
        <span className="text-xs font-semibold px-2 py-1 bg-brand-red/10 text-brand-red rounded-md whitespace-nowrap">
          {getTypeLabel(hotel.type)}
        </span>
      </div>
      
      {hotel.stars > 0 && (
        <div className="mb-3">
          {renderStars(hotel.stars)}
        </div>
      )}

      <div className="space-y-2 mt-auto text-sm text-text-secondary flex-1">
        <div className="flex items-start gap-2">
          <MapPin size={16} className="text-text-secondary shrink-0 mt-0.5" />
          <p className="line-clamp-2">{hotel.address}</p>
        </div>
        
        {hotel.distance_meters && (
          <div className="flex items-center gap-2">
            <Building2 size={16} className="text-text-secondary shrink-0" />
            <p>{getDistanceText(hotel.distance_meters)}</p>
          </div>
        )}

        {hotel.phone && (
          <div className="flex items-center gap-2">
            <Phone size={16} className="text-text-secondary shrink-0" />
            <p className="line-clamp-1">{hotel.phone}</p>
          </div>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-border-main flex justify-between">
        <a 
          href={hotel.maps_url} 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-sm font-medium text-brand-red hover:text-indigo-800 transition-colors"
          onClick={(e) => e.stopPropagation()}
        >
          View on OSM <ExternalLink size={14} />
        </a>
        
        {hotel.website && (
          <a 
            href={hotel.website} 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-sm font-medium text-text-secondary hover:text-text-primary transition-colors"
            onClick={(e) => e.stopPropagation()}
          >
            Website <ExternalLink size={14} />
          </a>
        )}
      </div>
    </div>
  );
}
