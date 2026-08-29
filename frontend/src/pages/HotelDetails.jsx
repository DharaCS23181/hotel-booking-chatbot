import { useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { MapPin, Star, Phone, Globe, ArrowLeft, Info, ExternalLink } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet default icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

export default function HotelDetails() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  
  // Retrieve hotel from router state
  const hotel = location.state?.hotel;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  if (!hotel) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] bg-bg-primary p-6 text-center">
        <h2 className="text-2xl font-bold text-text-primary mb-4">Hotel Not Found</h2>
        <p className="text-text-secondary mb-6 max-w-md">
          We couldn't load the details for this hotel. It may have been accessed directly without searching first.
        </p>
        <button 
          onClick={() => navigate('/hotels')}
          className="bg-brand-red-cta text-white px-6 py-2 rounded-lg font-medium hover:bg-brand-red-hover"
        >
          Go to Hotel Search
        </button>
      </div>
    );
  }

  // Placeholder image based on hotel name for consistency
  const placeholderImage = `https://source.unsplash.com/800x400/?hotel,resort&sig=${hotel.osm_id}`;

  return (
    <div className="bg-bg-primary min-h-[calc(100vh-4rem)] pb-12">
      
      {/* Top Banner & Back Button */}
      <div className="bg-bg-secondary border-b border-border-main sticky top-16 z-30 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-3">
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center text-text-secondary hover:text-brand-red transition-colors font-medium text-sm"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Results
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 mt-6 space-y-6">
        
        {/* Important Disclaimer Notice */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3 text-blue-800 text-sm">
          <Info className="h-5 w-5 flex-shrink-0 text-blue-600" />
          <p>
            <strong>Note:</strong> Live room prices, real-time availability, and direct booking are not provided by the current free OpenStreetMap data source. Contact the hotel directly for reservations.
          </p>
        </div>

        {/* Main Details Card */}
        <div className="bg-bg-secondary rounded-2xl shadow-sm border border-border-main overflow-hidden">
          
          {/* Header & Image */}
          <div className="h-64 sm:h-80 w-full bg-[#242A2F] relative">
            <img 
              src={placeholderImage} 
              alt={hotel.name || 'Hotel'} 
              className="w-full h-full object-cover"
              onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=800'; }}
            />
            <div className="absolute top-4 left-4">
              <span className="bg-bg-secondary/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-brand-red shadow-sm uppercase tracking-wide border border-border-main/50">
                {hotel.type || 'Accommodation'}
              </span>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
              <div>
                <h1 className="text-3xl font-extrabold text-text-primary mb-2">
                  {hotel.name || 'Unnamed Accommodation'}
                </h1>
                
                <div className="flex items-center text-[#F59E0B] mb-2">
                  {hotel.stars ? (
                    <>
                      {[...Array(hotel.stars)].map((_, i) => (
                        <Star key={i} className="h-5 w-5 fill-current" />
                      ))}
                      <span className="ml-2 text-text-secondary font-medium text-sm">
                        {hotel.stars}-Star Property
                      </span>
                    </>
                  ) : (
                    <span className="text-text-secondary text-sm italic">Rating unavailable</span>
                  )}
                </div>

                <div className="flex items-start text-text-secondary mt-2">
                  <MapPin className="h-5 w-5 mr-2 mt-0.5 text-text-secondary flex-shrink-0" />
                  <span>{hotel.address}</span>
                </div>
              </div>

              <div className="flex flex-col gap-3 min-w-[200px]">
                {hotel.website && (
                  <a href={hotel.website} target="_blank" rel="noopener noreferrer" className="w-full bg-brand-red-cta text-white px-4 py-2.5 rounded-lg font-medium hover:bg-brand-red-hover transition-colors flex items-center justify-center gap-2">
                    <Globe className="h-4 w-4" />
                    Visit Website
                  </a>
                )}
                {hotel.phone && (
                  <a href={`tel:${hotel.phone}`} className="w-full bg-bg-elevated text-text-primary px-4 py-2.5 rounded-lg font-medium hover:bg-[#242A2F] transition-colors flex items-center justify-center gap-2">
                    <Phone className="h-4 w-4" />
                    {hotel.phone}
                  </a>
                )}
                <a href={hotel.maps_url} target="_blank" rel="noopener noreferrer" className="w-full bg-bg-secondary border border-border-main text-text-primary px-4 py-2.5 rounded-lg font-medium hover:bg-bg-elevated transition-colors flex items-center justify-center gap-2">
                  <ExternalLink className="h-4 w-4" />
                  View on OSM
                </a>
              </div>
            </div>

            <hr className="border-border-main my-8" />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Map Section */}
              <div className="h-80 w-full rounded-xl overflow-hidden border border-border-main shadow-inner z-0">
                <MapContainer 
                  center={[hotel.latitude, hotel.longitude]} 
                  zoom={15} 
                  style={{ height: '100%', width: '100%' }}
                  scrollWheelZoom={false}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <Marker position={[hotel.latitude, hotel.longitude]}>
                    <Popup>{hotel.name}</Popup>
                  </Marker>
                </MapContainer>
              </div>

              {/* Data Section */}
              <div>
                <h3 className="text-lg font-bold text-text-primary mb-4">Location Details</h3>
                <dl className="space-y-4">
                  <div className="bg-bg-primary p-4 rounded-lg border border-border-main">
                    <dt className="text-sm font-medium text-text-secondary mb-1">Coordinates</dt>
                    <dd className="text-text-primary font-mono text-sm">
                      {hotel.latitude.toFixed(6)}, {hotel.longitude.toFixed(6)}
                    </dd>
                  </div>
                  <div className="bg-bg-primary p-4 rounded-lg border border-border-main">
                    <dt className="text-sm font-medium text-text-secondary mb-1">OSM ID</dt>
                    <dd className="text-text-primary font-mono text-sm">
                      {hotel.osm_type}/{hotel.osm_id}
                    </dd>
                  </div>
                  {hotel.distance_meters && (
                    <div className="bg-bg-primary p-4 rounded-lg border border-border-main">
                      <dt className="text-sm font-medium text-text-secondary mb-1">Distance from search</dt>
                      <dd className="text-text-primary font-medium">
                        {hotel.distance_meters < 1000 
                          ? `${Math.round(hotel.distance_meters)} meters` 
                          : `${(hotel.distance_meters / 1000).toFixed(2)} km`}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
