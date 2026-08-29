import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet's default icon path issues in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Create a custom red icon for the selected hotel
const selectedIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const defaultIcon = new L.Icon.Default();

// Component to handle map centering when a hotel is selected
function MapController({ selectedHotel, center, zoom }) {
  const map = useMap();
  
  useEffect(() => {
    if (selectedHotel) {
      map.setView([selectedHotel.latitude, selectedHotel.longitude], 16, {
        animate: true,
        duration: 0.5
      });
    } else if (center) {
      map.setView([center.latitude, center.longitude], zoom || 13);
    }
  }, [selectedHotel, center, map, zoom]);

  return null;
}

export default function HotelMap({ hotels, searchLocation, selectedHotelId }) {
  const selectedHotel = hotels.find(h => h.osm_id === selectedHotelId);
  const isDefault = !searchLocation && hotels.length === 0;
  
  // Default to a world view if nothing is searched, otherwise center on results
  const center = searchLocation || (hotels.length > 0 ? { latitude: hotels[0].latitude, longitude: hotels[0].longitude } : { latitude: 20, longitude: 0 });
  const zoom = isDefault ? 2 : 13;

  return (
    <MapContainer 
      center={[center.latitude, center.longitude]} 
      zoom={zoom} 
      style={{ height: '100%', width: '100%' }}
      scrollWheelZoom={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      
      {hotels.map((hotel) => (
        <Marker 
          key={hotel.osm_id} 
          position={[hotel.latitude, hotel.longitude]}
          icon={hotel.osm_id === selectedHotelId ? selectedIcon : defaultIcon}
          zIndexOffset={hotel.osm_id === selectedHotelId ? 1000 : 0}
        >
          <Popup>
            <div className="text-sm">
              <strong className="block mb-1 text-base">{hotel.name}</strong>
              {hotel.stars && <span className="block text-[#F59E0B] mb-1">{'★'.repeat(hotel.stars)}</span>}
              <span className="block text-text-secondary">{hotel.address}</span>
            </div>
          </Popup>
        </Marker>
      ))}
      
      <MapController selectedHotel={selectedHotel} center={center} zoom={zoom} />
    </MapContainer>
  );
}
