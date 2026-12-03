import { useEffect, useState } from "react";
import './index.css';
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
// Import the routing machine package
import "leaflet-routing-machine"; 

// Helper component to handle drawing the route path
function RoutingControl({ userLoc, destLoc }) {
  const map = useMap();

  useEffect(() => {
    if (!map || !userLoc || !destLoc) return;

    // Create the routing control instance
    const routingControl = L.Routing.control({
      waypoints: [
        L.latLng(userLoc.lat, userLoc.lng), // Start point
        L.latLng(destLoc.lat, destLoc.lng)  // End point
      ],
      lineOptions: {
        styles: [{ color: "#6FA1EC", weight: 6 }] // Styling for the route line
      },
      addWaypoints: false, // Disables user dragging to add midpoints
      draggableWaypoints: false,
      fitSelectedRoutes: true, // Automatically pans/zooms map to show the whole route
      show: false // Set to true if you want a text turn-by-turn instruction panel
    }).addTo(map);

    // Clean up the route line when coordinates change or component unmounts
    return () => map.removeControl(routingControl);
  }, [map, userLoc, destLoc]);

  return null;
}

export default function MiniMap({ destLat, destLng }) {
  const [userLocation, setUserLocation] = useState(null);
  const [error, setError] = useState("");

  const hasDestination = destLat !== undefined && destLng !== undefined;
  const destination = hasDestination ? { lat: destLat, lng: destLng } : null;

  // Track user location (needed always for the path origin, or as a fallback marker)
  useEffect(() => {
    if (!navigator.geolocation) {
      setError("Geolocation not supported by your browser");
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (err) => {
        setError(err.message);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 10000,
      }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  if (error) {
    return <div className="map-box">{error}</div>;
  }

  // Wait until we have the user's location to start plotting
  if (!userLocation) {
    return <div className="map-box">Loading map coordinates...</div>;
  }

  // Determine starting view center
  const initialCenter = destination ? [destination.lat, destination.lng] : [userLocation.lat, userLocation.lng];

  return (
    <div className="map-box">
      <MapContainer
        center={initialCenter}
        zoom={15}
        style={{ width: "100%", height: "100%" }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Workflow 1: If destination is provided, show the route path */}
        {destination && (
          <RoutingControl userLoc={userLocation} destLoc={destination} />
        )}

        {/* Workflow 2: If NO destination provided, just show the live user marker */}
        {!destination && (
          <Marker position={[userLocation.lat, userLocation.lng]}>
            <Popup>You are here 📍</Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
}