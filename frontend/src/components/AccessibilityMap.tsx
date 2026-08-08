"use client";

import { useEffect, useState } from "react";
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMapEvents,
} from "react-leaflet";
import L, { LatLngTuple } from "leaflet";
import "leaflet/dist/leaflet.css";

import {
  BarrierReport,
  getReports,
  getRoute,
} from "@/services/api";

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
      onSelect([event.latlng.lat, event.latlng.lng]);
    },
  });

  return null;
}

export default function AccessibilityMap() {
  const [start, setStart] = useState<LatLngTuple | null>(null);
  const [destination, setDestination] =
    useState<LatLngTuple | null>(null);

  const [route, setRoute] = useState<LatLngTuple[]>([]);

  const [distance, setDistance] =
    useState<number | null>(null);

  const [duration, setDuration] =
    useState<number | null>(null);

  const [score, setScore] =
    useState<number | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const [reports, setReports] =
    useState<BarrierReport[]>([]);

  const getAccessibilityStatus = (score: number) => {
    if (score >= 90)
      return {
        label: "Excellent",
        color: "#16a34a",
      };

    if (score >= 75)
      return {
        label: "Good",
        color: "#2563eb",
      };

    if (score >= 50)
      return {
        label: "Fair",
        color: "#ca8a04",
      };

    return {
      label: "Poor",
      color: "#dc2626",
    };
  };

  useEffect(() => {
    async function loadReports() {
      try {
        const data = await getReports();
        setReports(data);
      } catch (err) {
        console.error(err);
      }
    }

    loadReports();
  }, []);

  const handleLocationSelect = async (
    position: LatLngTuple
  ) => {
    if (!start) {
      setStart(position);
      setDestination(null);

      setRoute([]);

      setDistance(null);
      setDuration(null);
      setScore(null);

      setError(null);

      return;
    }

    if (!destination) {
      setDestination(position);

      setLoading(true);
      setError(null);

      try {
        const response = await getRoute(
          {
            latitude: start[0],
            longitude: start[1],
          },
          {
            latitude: position[0],
            longitude: position[1],
          }
        );

        const routeCoordinates: LatLngTuple[] =
          response.coordinates.map((coordinate) => [
            coordinate.latitude,
            coordinate.longitude,
          ]);

        setRoute(routeCoordinates);

        setDistance(response.distance_meters);
        setDuration(response.duration_seconds);
        setScore(response.accessibility_score);
      } catch (err) {
        console.error(err);

        setError("Unable to calculate route.");
      } finally {
        setLoading(false);
      }

      return;
    }

    setStart(position);

    setDestination(null);

    setRoute([]);

    setDistance(null);
    setDuration(null);
    setScore(null);

    setError(null);
  };

  const eta =
    duration !== null
      ? new Date(Date.now() + duration * 1000)
      : null;

  return (
    <div
      style={{
        height: "100%",
        width: "100%",
        position: "relative",
      }}
    >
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
            <Popup>Starting Point</Popup>
          </Marker>
        )}

        {destination && (
          <Marker position={destination} icon={markerIcon}>
            <Popup>Destination</Popup>
          </Marker>
        )}

        {reports.map((report) => (
          <Marker
            key={report.id}
            position={[
              report.latitude,
              report.longitude,
            ]}
          >
            <Popup>
              <strong>{report.barrier_type}</strong>

              <br />

              {report.description}
            </Popup>
          </Marker>
        ))}

        {route.length >= 2 && (
          <Polyline
            positions={route}
            pathOptions={{
              color: "#2563eb",
              weight: 6,
            }}
          />
        )}
      </MapContainer>

      {loading && (
        <div className="route-status">
          Calculating accessible route...
        </div>
      )}

      {error && (
        <div className="route-status">
          {error}
        </div>
      )}

      {distance !== null &&
        duration !== null &&
        score !== null && (
          <div className="route-panel">
            <h3>🚶 Accessible Route</h3>

            <p>
              <strong>Distance:</strong>{" "}
              {(distance / 1000).toFixed(2)} km
            </p>

            <p>
              <strong>Estimated Time:</strong>{" "}
              {Math.round(duration / 60)} min
            </p>

            <p>
              <strong>ETA:</strong>{" "}
              {eta?.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>

            <p>
              <strong>Accessibility:</strong>{" "}
              {score}/100
            </p>

            <span
              style={{
                display: "inline-block",
                marginTop: "10px",
                padding: "6px 12px",
                borderRadius: "999px",
                background: getAccessibilityStatus(score).color,
                color: "white",
                fontWeight: 600,
              }}
            >
              {getAccessibilityStatus(score).label}
            </span>
          </div>
        )}
    </div>
  );
}