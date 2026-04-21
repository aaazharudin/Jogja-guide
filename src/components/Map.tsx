import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import type { Place } from '../lib/gemini';

// Fix for default marker icons in React-Leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface MapProps {
    center: [number, number];
    places: Place[];
}

function ChangeView({ center }: { center: [number, number] }) {
    const map = useMap();
    map.setView(center, map.getZoom());
    return null;
}

export default function Map({ center, places }: MapProps) {
    return (
        <div className="h-full w-full relative">
            <MapContainer center={center} zoom={14} className="h-full w-full ring-1 ring-slate-200 shadow-sm overflow-hidden rounded-2xl">
                <ChangeView center={center} />
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* User Location Marker */}
                <Marker position={center}>
                    <Popup>
                        <div className="font-semibold">Anda di sini</div>
                    </Popup>
                </Marker>

                {/* Recommended Places */}
                {places.map((place, idx) => (
                    <Marker key={idx} position={[place.lat, place.lng]}>
                        <Popup>
                            <div className="p-1">
                                <h3 className="font-bold text-lg text-emerald-700">{place.name}</h3>
                                <span className="text-xs font-medium px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full mb-2 inline-block">
                                    {place.category}
                                </span>
                                <p className="text-sm text-slate-600 mb-3">{place.description}</p>
                                <a
                                    href={`https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-block w-full text-center bg-emerald-600 text-white py-2 px-4 rounded-lg text-sm font-semibold hover:bg-emerald-700 transition-colors"
                                >
                                    Navigasi ke Sini
                                </a>
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
        </div>
    );
}
