"use client";

import { useState } from "react";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMapEvents,
} from "react-leaflet";
import L, { LatLngTuple } from "leaflet";
import "leaflet/dist/leaflet.css";

const markerIcon = L.icon({
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

interface LocationSelectorProps {
  onSelect: (position: LatLngTuple) => void;
}

function LocationSelector({ onSelect }: LocationSelectorProps) {
  useMapEvents({
    click(event) {
      const position: LatLngTuple = [
        event.latlng.lat,
        event.latlng.lng,
      ];

      onSelect(position);
    },
  });

  return null;
}

export default function AccessibilityMap() {
  const [start, setStart] = useState<LatLngTuple | null>(null);
  const [destination, setDestination] =
    useState<LatLngTuple | null>(null);

  const handleLocationSelect = (position: LatLngTuple) => {
    if (!start) {
      setStart(position);
      return;
    }

    if (!destination) {
      setDestination(position);
      return;
    }

    // Third click starts a new route selection.
    setStart(position);
    setDestination(null);
  };

  return (
    <MapContainer
      center={[23.2599, 77.4126]}
      zoom={13}
      style={{
        height: "100%",
        width: "100%",
      }}
    >
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <LocationSelector onSelect={handleLocationSelect} />

      {start && (
        <Marker position={start} icon={markerIcon}>
          <Popup>Starting point</Popup>
        </Marker>
      )}

      {destination && (
        <Marker position={destination} icon={markerIcon}>
          <Popup>Destination</Popup>
        </Marker>
      )}
    </MapContainer>
  );
}