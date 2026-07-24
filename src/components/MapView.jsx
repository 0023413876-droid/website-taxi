import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useTaxi } from '../context/TaxiContext';
import { Car, MapPin, Navigation } from 'lucide-react';

// Custom Leaflet DivIcons using inline SVG styling for crisp rendering
const createPickupIcon = () =>
  L.divIcon({
    className: 'custom-pickup-icon',
    html: `<div style="width: 34px; height: 34px; background: #3b82f6; border: 3px solid #fff; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 15px rgba(59, 130, 246, 0.7);"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg></div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17]
  });

const createDropoffIcon = () =>
  L.divIcon({
    className: 'custom-dropoff-icon',
    html: `<div style="width: 34px; height: 34px; background: #f43f5e; border: 3px solid #fff; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 15px rgba(244, 63, 94, 0.7);"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg></div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 34]
  });

const createDriverIcon = (isBusy = false) =>
  L.divIcon({
    className: 'custom-driver-icon',
    html: `<div style="width: 38px; height: 38px; background: ${isBusy ? '#f59e0b' : '#10b981'}; border: 2.5px solid #fff; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 15px ${isBusy ? 'rgba(245, 158, 11, 0.7)' : 'rgba(16, 185, 129, 0.7)'};"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.5 2.8C1.4 11.2 1 12.1 1 13v3c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg></div>`,
    iconSize: [38, 38],
    iconAnchor: [19, 19]
  });

const createUserGpsIcon = () =>
  L.divIcon({
    className: 'custom-user-gps-icon',
    html: `<div style="width: 40px; height: 40px; background: rgba(59, 130, 246, 0.25); border: 2px solid #3b82f6; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 20px rgba(59, 130, 246, 0.8);"><div style="width: 16px; height: 16px; background: #3b82f6; border: 2.5px solid #fff; border-radius: 50%;"></div></div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 20]
  });

// Component to dynamically re-center map when locations change
function MapRecenter({ coords }) {
  const map = useMap();
  useEffect(() => {
    if (coords && coords[0] && coords[1]) {
      map.flyTo(coords, 14, { duration: 1.2 });
    }
  }, [coords, map]);
  return null;
}

// Component to handle map clicks for custom location picking
function MapEventsHandler({ onSelectCoords }) {
  useMapEvents({
    click(e) {
      if (onSelectCoords) {
        onSelectCoords([e.latlng.lat, e.latlng.lng]);
      }
    }
  });
  return null;
}

export default function MapView({ onSelectCoords, isSelectingTarget }) {
  const [mapStyle, setMapStyle] = React.useState('voyager'); // 'voyager' | 'dark' | 'satellite' | 'osm'

  const { 
    pickupLocation, 
    dropoffLocation, 
    drivers, 
    rideState, 
    activeDriver, 
    driverCurrentCoords,
    customerGpsCoords,
    locateCustomerGps,
    isLocatingGps
  } = useTaxi();

  const centerCoords = pickupLocation ? pickupLocation.coords : customerGpsCoords || [10.4552, 105.6325];

  // Route Polyline coords
  const routePolyline =
    pickupLocation && dropoffLocation
      ? [pickupLocation.coords, dropoffLocation.coords]
      : [];

  const tileProviders = {
    voyager: {
      url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: 'abcd'
    },
    dark: {
      url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: 'abcd'
    },
    satellite: {
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
    },
    osm: {
      url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }
  };

  const currentTile = tileProviders[mapStyle] || tileProviders.voyager;

  return (
    <div style={{ width: '100%', height: '100%', minHeight: '400px', borderRadius: '16px', overflow: 'hidden', position: 'relative', border: '1px solid rgba(255, 255, 255, 0.12)' }}>
      
      {/* Floating TAXI TỰ DO Logo Brand Badge on Map */}
      <div style={{
        position: 'absolute',
        top: '16px',
        left: '16px',
        zIndex: 1000,
        background: 'rgba(15, 23, 42, 0.9)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        borderRadius: '14px',
        padding: '6px 14px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
        pointerEvents: 'auto'
      }}>
        <div style={{ width: '36px', height: '36px', background: '#ffffff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1.5px solid rgba(255,255,255,0.8)', overflow: 'hidden', flexShrink: 0 }}>
          <img src="/logo.jpg" alt="Taxi Tự Do Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
        <div>
          <div style={{
            background: 'linear-gradient(135deg, #ffffff, #60a5fa)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontWeight: 900, fontSize: '13px', lineHeight: 1.1, letterSpacing: '0.4px'
          }}>TAXI TỰ DO</div>
          <div style={{ color: '#10b981', fontSize: '9.5px', fontWeight: 700, letterSpacing: '0.3px' }}>BẢN ĐỒ ĐIỀU XE TRỰC TUYẾN</div>
        </div>
      </div>

      {/* Floating Map Tile Switcher */}
      <div style={{
        position: 'absolute',
        top: '16px',
        right: '16px',
        zIndex: 1000,
        background: 'rgba(15, 23, 42, 0.92)',
        backdropFilter: 'blur(16px)',
        border: '1.5px solid rgba(255, 255, 255, 0.25)',
        borderRadius: '14px',
        padding: '5px',
        display: 'flex',
        gap: '5px',
        boxShadow: '0 8px 25px rgba(0,0,0,0.6)'
      }}>
        {[
          { id: 'voyager', label: '🗺️ Đô Thị HD' },
          { id: 'dark', label: '🌙 Ban Đêm' },
          { id: 'satellite', label: '🛰️ Vệ Tinh' },
          { id: 'osm', label: '📍 Chuẩn' }
        ].map(style => (
          <button
            key={style.id}
            onClick={() => setMapStyle(style.id)}
            style={{
              padding: '6px 12px',
              borderRadius: '10px',
              border: mapStyle === style.id ? '1px solid rgba(255,255,255,0.4)' : '1px solid rgba(255,255,255,0.1)',
              background: mapStyle === style.id ? 'linear-gradient(135deg, #3b82f6, #1d4ed8)' : 'rgba(255,255,255,0.08)',
              color: mapStyle === style.id ? '#ffffff' : 'rgba(255,255,255,0.85)',
              fontSize: '11px',
              fontWeight: mapStyle === style.id ? 800 : 600,
              cursor: 'pointer',
              transition: 'all 0.2s',
              boxShadow: mapStyle === style.id ? '0 3px 12px rgba(59, 130, 246, 0.6)' : 'none'
            }}
          >
            {style.label}
          </button>
        ))}
      </div>

      {/* Floating GPS Location Target Button */}
      <button
        onClick={locateCustomerGps}
        style={{
          position: 'absolute',
          bottom: '24px',
          right: '24px',
          zIndex: 1000,
          background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
          color: '#fff',
          border: '2px solid #fff',
          borderRadius: '30px',
          padding: '0.6rem 1.25rem',
          fontSize: '0.85rem',
          fontWeight: 700,
          cursor: 'pointer',
          boxShadow: '0 4px 20px rgba(59, 130, 246, 0.6)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          transition: 'all 0.2s ease'
        }}
      >
        <Navigation size={18} className={isLocatingGps ? 'animate-spin' : ''} />
        {isLocatingGps ? 'Đang định vị GPS...' : '🎯 Vị Trí Hiện Tại Của Tôi'}
      </button>

      {isSelectingTarget && (
        <div style={{ position: 'absolute', top: '16px', left: '50%', transform: 'translateX(-50%)', zIndex: 1000, background: 'rgba(244, 63, 94, 0.95)', color: '#fff', padding: '0.5rem 1.25rem', borderRadius: '20px', fontWeight: 600, fontSize: '0.85rem', boxShadow: '0 4px 15px rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <MapPin size={16} /> Click trực tiếp lên bản đồ để chọn điểm đến
        </div>
      )}

      <MapContainer center={centerCoords} zoom={13} scrollWheelZoom={true} style={{ width: '100%', height: '100%' }}>
        {/* Render exact TileLayer based on mapStyle */}
        {mapStyle === 'satellite' ? (
          <>
            <TileLayer
              key="satellite-base"
              attribution="Tiles &copy; Esri World Imagery"
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              maxZoom={19}
            />
            <TileLayer
              key="satellite-labels"
              url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}"
              maxZoom={19}
            />
          </>
        ) : mapStyle === 'dark' ? (
          <TileLayer
            key="dark"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png"
            subdomains={['a', 'b', 'c', 'd']}
            maxZoom={20}
          />
        ) : mapStyle === 'osm' ? (
          <TileLayer
            key="osm"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
          />
        ) : (
          <TileLayer
            key="voyager"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png"
            subdomains={['a', 'b', 'c', 'd']}
            maxZoom={20}
          />
        )}

        <MapRecenter coords={driverCurrentCoords || centerCoords} />
        <MapEventsHandler onSelectCoords={onSelectCoords} />

        {/* Customer Live GPS Marker */}
        {customerGpsCoords && (
          <Marker position={customerGpsCoords} icon={createUserGpsIcon()}>
            <Popup>
              <strong>Vị Trí Hiện Tại Của Bạn (Customer Live GPS):</strong>
              <br />
              Tọa độ: {customerGpsCoords[0].toFixed(4)}, {customerGpsCoords[1].toFixed(4)}
            </Popup>
          </Marker>
        )}

        {/* Pickup Pin */}
        {pickupLocation && (
          <Marker position={pickupLocation.coords} icon={createPickupIcon()}>
            <Popup>
              <strong>Điểm đón (Pickup):</strong>
              <br />
              {pickupLocation.name}
            </Popup>
          </Marker>
        )}

        {/* Dropoff Pin */}
        {dropoffLocation && (
          <Marker position={dropoffLocation.coords} icon={createDropoffIcon()}>
            <Popup>
              <strong>Điểm đến (Destination):</strong>
              <br />
              {dropoffLocation.name}
            </Popup>
          </Marker>
        )}

        {/* Route Polyline Path */}
        {routePolyline.length === 2 && (
          <Polyline
            positions={routePolyline}
            color="#10b981"
            weight={5}
            opacity={0.8}
            dashArray={rideState === 'searching' ? '10, 10' : undefined}
          />
        )}

        {/* Display All Available Online Fleet Drivers */}
        {rideState === 'idle' &&
          drivers.map((drv) => (
            <Marker key={drv.id} position={drv.coords} icon={createDriverIcon(drv.status === 'busy')}>
              <Popup>
                <div>
                  <strong>{drv.name}</strong> ({drv.licensePlate})
                  <br />
                  Loại xe: {drv.vehicleModel}
                  <br />
                  Trạng thái: <span style={{ color: drv.status === 'online' ? '#10b981' : '#f59e0b' }}>{drv.status.toUpperCase()}</span>
                </div>
              </Popup>
            </Marker>
          ))}

        {/* Active Driver Movement Marker during Ride */}
        {activeDriver && driverCurrentCoords && (
          <Marker position={driverCurrentCoords} icon={createDriverIcon(true)}>
            <Popup>
              <strong>{activeDriver.name} ({activeDriver.licensePlate})</strong>
              <br />
              Đang di chuyển chở khách
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
}
