import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

// Component to dynamically update map center
const RecenterMap = ({ coords }) => {
    const map = useMap();
    useEffect(() => {
        if (coords) map.flyTo(coords, map.getZoom());
    }, [coords, map]);
    return null;
};

const MapView = ({ routes }) => {
    const [currentPos, setCurrentPos] = useState([12.9716, 77.5946]);
    const [path, setPath] = useState([]);

    useEffect(() => {
        if (!navigator.geolocation) return;
        
        // Get initial position first to avoid zooming from default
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
            <MapContainer center={currentPos} zoom={15} style={{ height: '100%', width: '100%' }}>
                <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
                <RecenterMap coords={currentPos} />
                
                {/* User's Live Path */}
                {path.length > 0 && (
                    <Polyline positions={path} pathOptions={{ color: '#3b82f6', weight: 5, opacity: 0.9 }} />
                )}
                
                {/* User Marker */}
                <Marker position={currentPos}>
                    <Popup>Live Tracking Active</Popup>
                </Marker>

                {/* Legacy Routes */}
                {routes && routes.map((route, idx) => (
                    <Polyline
                        key={idx}
                        positions={route.coords || route.coordinates || []}
                        pathOptions={{ color: route.color || '#ef4444', weight: 3, opacity: 0.4 }}
                    />
                ))}
            </MapContainer>
        </div>
    );
};

export default MapView;