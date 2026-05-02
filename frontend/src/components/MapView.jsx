import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in Leaflet
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const DestinationIcon = L.icon({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
    iconSize: [30, 46],
    iconAnchor: [15, 46],
    className: 'destination-marker'
});

// Component to handle map clicks
const MapEvents = ({ onClick }) => {
    useMapEvents({
        click(e) {
            onClick({ lat: e.latlng.lat, lng: e.latlng.lng });
        },
    });
    return null;
};

const RecenterMap = ({ coords }) => {
    const map = useMap();
    useEffect(() => {
        if (coords) map.flyTo(coords, map.getZoom());
    }, [coords, map]);
    return null;
};

const MapView = ({ routes, onMapClick, destination }) => {
    const [currentPos, setCurrentPos] = useState([12.9716, 77.5946]);
    const [path, setPath] = useState([]);

    useEffect(() => {
        if (!navigator.geolocation) return;
        
        navigator.geolocation.getCurrentPosition((pos) => {
            const newPos = [pos.coords.latitude, pos.coords.longitude];
            setCurrentPos(newPos);
            setPath([newPos]);
        });

        const watchId = navigator.geolocation.watchPosition(
            (pos) => {
                const newPos = [pos.coords.latitude, pos.coords.longitude];
                setCurrentPos(newPos);
                setPath(prev => [...prev, newPos]);
            },
            (err) => console.warn("Live location error:", err),
            { enableHighAccuracy: true, maximumAge: 10000, timeout: 5000 }
        );
        
        return () => navigator.geolocation.clearWatch(watchId);
    }, []);

    return (
        <div className="h-full w-full rounded-3xl overflow-hidden border border-slate-800 shadow-2xl">
            <MapContainer center={currentPos} zoom={14} style={{ height: '100%', width: '100%' }}>
                <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
                <RecenterMap coords={currentPos} />
                <MapEvents onClick={onMapClick} />
                
                {/* User's Live Path */}
                {path.length > 0 && (
                    <Polyline positions={path} pathOptions={{ color: '#3b82f6', weight: 5, opacity: 0.9 }} />
                )}
                
                {/* User Marker */}
                <Marker position={currentPos}>
                    <Popup>Your Location</Popup>
                </Marker>

                {/* Destination Marker */}
                {destination && (
                    <Marker position={[destination.lat, destination.lng]} icon={DestinationIcon}>
                        <Popup>Locked Destination</Popup>
                    </Marker>
                )}

                {/* Green Corridors & Risky Paths */}
                {routes && routes.map((route, idx) => (
                    <Polyline
                        key={idx}
                        positions={route.coordinates || []}
                        pathOptions={{ color: route.color || '#ef4444', weight: route.type === 'SAFE' ? 6 : 4, opacity: 0.8, dashArray: route.type === 'SAFE' ? '' : '10, 10' }}
                    >
                        <Popup>
                            <div className="p-2">
                                <h4 className="font-black text-xs uppercase mb-1">{route.name}</h4>
                                <p className="text-[10px] text-slate-500">{route.risk}</p>
                            </div>
                        </Popup>
                    </Polyline>
                ))}
            </MapContainer>
            <style>{`
                .destination-marker { filter: hue-rotate(140deg) brightness(1.2) drop-shadow(0 0 10px #10b981); }
            `}</style>
        </div>
    );
};

export default MapView;