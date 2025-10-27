import React, { useState, useEffect, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  Polyline,
  Marker,
  Popup,
} from "react-leaflet";
import L from "leaflet";
import Controls from "./Controls";

// Fix for default markers in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

const INITIAL_CENTER = [17.385044, 78.486671];

// Custom vehicle icon
const createVehicleIcon = () => {
  return L.divIcon({
    className: "vehicle-marker",
    html: '<div style="background-color: #dc2626; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);"></div>',
    iconSize: [26, 26],
    iconAnchor: [13, 13],
  });
};

const VehicleMap = () => {
  const [routeData, setRouteData] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const intervalRef = useRef(null);
  const mapRef = useRef();

  // Load route data
  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetch("/dummy-route.json");
        const data = await response.json();

        const transformedData = data.map((point) => ({
          lat: point.latitude,
          lng: point.longitude,
          timestamp: point.timestamp,
        }));

        setRouteData(transformedData);
      } catch (error) {
        console.error("Error loading route data:", error);
      }
    };

    loadData();
  }, []);

  // Simulation logic
  useEffect(() => {
    if (
      isPlaying &&
      routeData.length > 0 &&
      currentIndex < routeData.length - 1
    ) {
      intervalRef.current = setInterval(() => {
        setCurrentIndex((prevIndex) => {
          const nextIndex = prevIndex + 1;

          // Auto-stop when reaching the end
          if (nextIndex >= routeData.length - 1) {
            setIsPlaying(false);
          }

          return Math.min(nextIndex, routeData.length - 1);
        });
      }, 1000); // Update every second
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying, currentIndex, routeData]);

  const currentPosition = routeData[currentIndex] ||
    routeData[0] || { lat: INITIAL_CENTER[0], lng: INITIAL_CENTER[1] };
  const fullRouteCoords = routeData.map((p) => [p.lat, p.lng]);
  const traveledRouteCoords = routeData
    .slice(0, currentIndex + 1)
    .map((p) => [p.lat, p.lng]);
  const progress =
    routeData.length > 0 ? ((currentIndex + 1) / routeData.length) * 100 : 0;

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const resetSimulation = () => {
    setIsPlaying(false);
    setCurrentIndex(0);
  };

  const handleStepForward = () => {
    if (currentIndex < routeData.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handleStepBackward = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  if (routeData.length === 0) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading route data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-full relative">
      <MapContainer
        center={INITIAL_CENTER}
        zoom={15}
        scrollWheelZoom={true}
        className="h-full w-full z-0"
        ref={mapRef}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Full planned route */}
        {routeData.length > 0 && (
          <Polyline
            pathOptions={{ color: "#6b7280", weight: 4, opacity: 0.6 }}
            positions={fullRouteCoords}
          />
        )}

        {/* Traveled route */}
        {traveledRouteCoords.length > 0 && (
          <Polyline
            pathOptions={{ color: "#dc2626", weight: 6, opacity: 0.8 }}
            positions={traveledRouteCoords}
          />
        )}

        {/* Vehicle marker */}
        {currentPosition && (
          <Marker
            position={[currentPosition.lat, currentPosition.lng]}
            icon={createVehicleIcon()}
          >
            <Popup>
              <div className="text-center">
                <strong>Vehicle Position</strong>
                <br />
                Lat: {currentPosition.lat.toFixed(6)}
                <br />
                Lng: {currentPosition.lng.toFixed(6)}
                <br />
                Time: {new Date(currentPosition.timestamp).toLocaleTimeString()}
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>

      {/* Controls Component */}
      <Controls
        currentPosition={currentPosition}
        currentIndex={currentIndex}
        routeData={routeData}
        isPlaying={isPlaying}
        onPlayPause={togglePlay}
        onReset={resetSimulation}
        progress={progress}
      />

      {/* Additional controls */}
      <div className="absolute bottom-4 left-4 z-[1000] flex gap-2">
        <button
          onClick={handleStepBackward}
          disabled={currentIndex === 0}
          className="px-3 py-2 bg-white shadow-lg rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition"
        >
          ⏪
        </button>
        <button
          onClick={handleStepForward}
          disabled={currentIndex >= routeData.length - 1}
          className="px-3 py-2 bg-white shadow-lg rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition"
        >
          ⏩
        </button>
      </div>

      {/* Progress indicator */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-[1000] bg-white px-4 py-2 rounded-lg shadow-lg">
        <span className="text-sm font-medium text-gray-700">
          Point {currentIndex + 1} of {routeData.length}
        </span>
      </div>
    </div>
  );
};

export default VehicleMap;
