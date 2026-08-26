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
  getLocalRoute,
  AccessibilityPreferences,
  Coordinate,
} from "@/services/api";


/* ============================================================
   LEAFLET MARKER ICON
   ============================================================ */

const markerIcon = L.icon({
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",

  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",

  iconAnchor: [12, 41],

  popupAnchor: [1, -34],
});


/* ============================================================
   LOCATION SELECTOR
   ============================================================ */

interface LocationSelectorProps {
  onSelect: (position: LatLngTuple) => void;
}

function LocationSelector({
  onSelect,
}: LocationSelectorProps) {
  useMapEvents({
    click(event) {
      onSelect([
        event.latlng.lat,
        event.latlng.lng,
      ]);
    },
  });

  return null;
}


/* ============================================================
   COMPONENT PROPS
   ============================================================ */

interface AccessibilityMapProps {
  /*
   * Preferences are controlled by page.tsx.
   */
  preferences: AccessibilityPreferences;

  /*
   * Coordinates supplied by page.tsx.
   */
  requestedStart?: Coordinate | null;

  requestedDestination?: Coordinate | null;

  /*
   * Incremented whenever the user presses
   * "Find Accessible Route".
   */
  routeRequestId?: number;
}


/* ============================================================
   MAIN COMPONENT
   ============================================================ */

export default function AccessibilityMap({
  preferences,
  requestedStart,
  requestedDestination,
  routeRequestId,
}: AccessibilityMapProps) {


  /* ==========================================================
     START / DESTINATION
     ========================================================== */

  const [start, setStart] =
    useState<LatLngTuple | null>(null);

  const [destination, setDestination] =
    useState<LatLngTuple | null>(null);


  /* ==========================================================
     ROUTE
     ========================================================== */

  const [route, setRoute] =
    useState<LatLngTuple[]>([]);


  /* ==========================================================
     ROUTE INFORMATION
     ========================================================== */

  const [distance, setDistance] =
    useState<number | null>(null);

  const [duration, setDuration] =
    useState<number | null>(null);

  const [score, setScore] =
    useState<number | null>(null);

  const [nodeCount, setNodeCount] =
    useState<number | null>(null);


  /* ==========================================================
     UI STATE
     ========================================================== */

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);


  /* ==========================================================
     BARRIER REPORTS
     ========================================================== */

  const [reports, setReports] =
    useState<BarrierReport[]>([]);


  /* ==========================================================
     ACCESSIBILITY SCORE STATUS
     ========================================================== */

  const getAccessibilityStatus = (
    value: number
  ) => {

    if (value >= 90) {
      return {
        label: "Excellent",
        color: "#16a34a",
      };
    }

    if (value >= 75) {
      return {
        label: "Good",
        color: "#2563eb",
      };
    }

    if (value >= 50) {
      return {
        label: "Fair",
        color: "#ca8a04",
      };
    }

    return {
      label: "Poor",
      color: "#dc2626",
    };
  };


  /* ==========================================================
     LOAD BARRIER REPORTS
     ========================================================== */

  useEffect(() => {

    async function loadReports() {

      try {

        const data = await getReports();

        setReports(data);

      } catch (err) {

        console.error(
          "Failed to load reports:",
          err
        );

      }
    }

    loadReports();

  }, []);


  /* ==========================================================
     CALCULATE ROUTE
     ========================================================== */

  const calculateRoute = async (
    routeStart: LatLngTuple,
    routeDestination: LatLngTuple,
    routePreferences: AccessibilityPreferences
  ) => {

    setLoading(true);

    setError(null);

    try {

      console.log(
        "Calculating route with preferences:",
        routePreferences
      );


      /* ======================================================
         CALL LOCAL ROUTING API
         ====================================================== */

      const response = await getLocalRoute(

        {
          latitude: routeStart[0],
          longitude: routeStart[1],
        },

        {
          latitude: routeDestination[0],
          longitude: routeDestination[1],
        },

        routePreferences

      );


      /* ======================================================
         CONVERT BACKEND COORDINATES
         ====================================================== */

      const routeCoordinates: LatLngTuple[] =
        response.coordinates.map(
          (coordinate) => [
            coordinate.latitude,
            coordinate.longitude,
          ]
        );


      /* ======================================================
         UPDATE ROUTE
         ====================================================== */

      setRoute(routeCoordinates);


      /* ======================================================
         UPDATE METRICS
         ====================================================== */

      setNodeCount(
        response.node_count
      );

      setDistance(
        response.distance_meters
      );

      setDuration(
        response.duration_seconds
      );

      setScore(
        response.accessibility_score
      );


    } catch (err) {

      console.error(
        "Route calculation failed:",
        err
      );

      setRoute([]);

      setDistance(null);

      setDuration(null);

      setScore(null);

      setNodeCount(null);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to calculate route."
      );

    } finally {

      setLoading(false);

    }
  };


  /* ==========================================================
     SIDEBAR ROUTE REQUEST
     ========================================================== */

  useEffect(() => {

    /*
     * Do nothing until page.tsx provides:
     *
     * 1. starting coordinate
     * 2. destination coordinate
     * 3. route request ID
     */

    if (
      !requestedStart ||
      !requestedDestination ||
      routeRequestId === undefined ||
      routeRequestId === 0
    ) {
      return;
    }


    /* ======================================================
       CONVERT TO LEAFLET COORDINATES
       ====================================================== */

    const routeStart: LatLngTuple = [
      requestedStart.latitude,
      requestedStart.longitude,
    ];

    const routeDestination: LatLngTuple = [
      requestedDestination.latitude,
      requestedDestination.longitude,
    ];


    /* ======================================================
       UPDATE MAP MARKERS
       ====================================================== */

    setStart(routeStart);

    setDestination(routeDestination);


    /* ======================================================
       CALCULATE ROUTE
       ====================================================== */

    calculateRoute(
      routeStart,
      routeDestination,
      preferences
    );

    /*
     * routeRequestId intentionally controls when this effect
     * runs.
     *
     * Therefore changing a checkbox alone does NOT calculate
     * a new route.
     *
     * The user must press "Find Accessible Route".
     */

    // eslint-disable-next-line react-hooks/exhaustive-deps

  }, [routeRequestId]);


  /* ==========================================================
     RESET ROUTE
     ========================================================== */

  const resetRoute = () => {

    setStart(null);

    setDestination(null);

    setRoute([]);

    setDistance(null);

    setDuration(null);

    setScore(null);

    setNodeCount(null);

    setError(null);

    setLoading(false);
  };


  /* ==========================================================
     MAP LOCATION SELECTION
     ========================================================== */

  const handleLocationSelect = async (
    position: LatLngTuple
  ) => {

    /* --------------------------------------------------------
       FIRST CLICK → START
       -------------------------------------------------------- */

    if (!start) {

      setStart(position);

      setDestination(null);

      setRoute([]);

      setDistance(null);

      setDuration(null);

      setScore(null);

      setNodeCount(null);

      setError(null);

      return;
    }


    /* --------------------------------------------------------
       SECOND CLICK → DESTINATION
       -------------------------------------------------------- */

    if (!destination) {

      setDestination(position);

      await calculateRoute(
        start,
        position,
        preferences
      );

      return;
    }


    /* --------------------------------------------------------
       THIRD CLICK → NEW START
       -------------------------------------------------------- */

    setStart(position);

    setDestination(null);

    setRoute([]);

    setDistance(null);

    setDuration(null);

    setScore(null);

    setNodeCount(null);

    setError(null);
  };


  /* ==========================================================
     ETA
     ========================================================== */

  const eta =
    duration !== null
      ? new Date(
          Date.now() +
          duration * 1000
        )
      : null;


  /* ==========================================================
     ACCESSIBILITY STATUS
     ========================================================== */

  const accessibilityStatus =
    score !== null
      ? getAccessibilityStatus(score)
      : null;


  /* ==========================================================
     RENDER
     ========================================================== */

  return (

    <div
      style={{
        height: "100%",
        width: "100%",
        position: "relative",
      }}
    >


      {/* ====================================================
          MAP
          ==================================================== */}

      <MapContainer
        center={[
          23.2599,
          77.4126,
        ]}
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


        {/* ==================================================
            MAP CLICK LOCATION SELECTOR
            ================================================== */}

        <LocationSelector
          onSelect={handleLocationSelect}
        />


        {/* ==================================================
            START MARKER
            ================================================== */}

        {start && (

          <Marker
            position={start}
            icon={markerIcon}
          >

            <Popup>

              <strong>
                Starting Point
              </strong>

            </Popup>

          </Marker>

        )}


        {/* ==================================================
            DESTINATION MARKER
            ================================================== */}

        {destination && (

          <Marker
            position={destination}
            icon={markerIcon}
          >

            <Popup>

              <strong>
                Destination
              </strong>

            </Popup>

          </Marker>

        )}


        {/* ==================================================
            BARRIER REPORTS
            ================================================== */}

        {reports.map((report) => (

          <Marker
            key={report.id}
            position={[
              report.latitude,
              report.longitude,
            ]}
          >

            <Popup>

              <strong>
                {report.barrier_type}
              </strong>

              <br />

              {report.description}

            </Popup>

          </Marker>

        ))}


        {/* ==================================================
            ROUTE LINE
            ================================================== */}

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


      {/* =====================================================
          START INSTRUCTION
          ===================================================== */}

      {!start && !loading && (

        <div
          style={{
            position: "absolute",

            top: "20px",

            left: "20px",

            zIndex: 1000,

            background: "white",

            padding: "12px 16px",

            borderRadius: "10px",

            boxShadow:
              "0 2px 10px rgba(0,0,0,0.2)",

            fontSize: "14px",
          }}
        >

          📍 Click on the map to select
          your starting point.

        </div>

      )}


      {/* =====================================================
          DESTINATION INSTRUCTION
          ===================================================== */}

      {start &&
        !destination &&
        !loading && (

          <div
            style={{
              position: "absolute",

              top: "20px",

              left: "20px",

              zIndex: 1000,

              background: "white",

              padding: "12px 16px",

              borderRadius: "10px",

              boxShadow:
                "0 2px 10px rgba(0,0,0,0.2)",

              fontSize: "14px",
            }}
          >

            🎯 Now click on the map to
            select your destination.

          </div>

        )}


      {/* =====================================================
          LOADING
          ===================================================== */}

      {loading && (

        <div
          style={{
            position: "absolute",

            top: "20px",

            left: "50%",

            transform:
              "translateX(-50%)",

            zIndex: 3000,

            background: "white",

            padding: "12px 20px",

            borderRadius: "10px",

            boxShadow:
              "0 2px 10px rgba(0,0,0,0.2)",

            fontWeight: "bold",

            whiteSpace: "nowrap",
          }}
        >

          🚶 Calculating accessible
          route...

        </div>

      )}


      {/* =====================================================
          ERROR
          ===================================================== */}

      {error && (

        <div
          style={{
            position: "absolute",

            top: "70px",

            left: "50%",

            transform:
              "translateX(-50%)",

            zIndex: 3000,

            background: "#fee2e2",

            color: "#b91c1c",

            padding: "12px 20px",

            borderRadius: "10px",

            boxShadow:
              "0 2px 10px rgba(0,0,0,0.2)",

            maxWidth: "500px",

            fontSize: "14px",
          }}
        >

          ⚠ {error}

        </div>

      )}


      {/* =====================================================
          ROUTE INFORMATION PANEL
          ===================================================== */}

      {nodeCount !== null && (

        <div
          style={{
            position: "absolute",

            top: "20px",

            right: "20px",

            zIndex: 1500,

            width: "300px",

            maxWidth: "calc(100% - 40px)",

            background: "white",

            padding: "18px",

            borderRadius: "12px",

            boxShadow:
              "0 4px 15px rgba(0,0,0,0.25)",

            boxSizing: "border-box",
          }}
        >

          {/* =================================================
              TITLE
              ================================================= */}

          <h3
            style={{
              marginTop: 0,

              marginBottom: "12px",

              fontSize: "17px",
            }}
          >

            🚶 A* Accessible Route

          </h3>


          {/* =================================================
              ROUTING ENGINE
              ================================================= */}

          <p>

            <strong>
              Routing Engine:
            </strong>{" "}

            Local A* Algorithm

          </p>


          {/* =================================================
              GRAPH NODES
              ================================================= */}

          <p>

            <strong>
              Graph Nodes:
            </strong>{" "}

            {nodeCount}

          </p>


          {/* =================================================
              DISTANCE
              ================================================= */}

          <p>

            <strong>
              Distance:
            </strong>{" "}

            {distance !== null
              ? `${(
                  distance / 1000
                ).toFixed(2)} km`
              : "--"}

          </p>


          {/* =================================================
              DURATION
              ================================================= */}

          <p>

            <strong>
              Duration:
            </strong>{" "}

            {duration !== null
              ? `${Math.ceil(
                  duration / 60
                )} min`
              : "--"}

          </p>


          {/* =================================================
              ETA
              ================================================= */}

          {eta && (

            <p>

              <strong>
                ETA:
              </strong>{" "}

              {eta.toLocaleTimeString(
                [],
                {
                  hour: "2-digit",
                  minute: "2-digit",
                }
              )}

            </p>

          )}


          {/* =================================================
              ACCESSIBILITY SCORE
              ================================================= */}

          {accessibilityStatus && (

            <p>

              <strong>
                Accessibility Score:
              </strong>{" "}

              <span
                style={{
                  color:
                    accessibilityStatus.color,

                  fontWeight: "bold",
                }}
              >

                {score}/100{" "}

                (
                {accessibilityStatus.label}
                )

              </span>

            </p>

          )}


          {/* =================================================
              ACTIVE PREFERENCES
              ================================================= */}

          <div
            style={{
              marginTop: "12px",

              padding: "10px",

              background: "#f8fafc",

              borderRadius: "8px",

              fontSize: "13px",
            }}
          >

            <strong>
              Route Preferences
            </strong>


            <div
              style={{
                marginTop: "6px",
                lineHeight: "1.7",
              }}
            >

              {preferences.avoid_stairs && (
                <div>
                  ✓ Avoid stairs
                </div>
              )}


              {preferences.avoid_steep_slopes && (
                <div>
                  ✓ Avoid steep slopes
                </div>
              )}


              {preferences.avoid_uneven_surfaces && (
                <div>
                  ✓ Avoid uneven surfaces
                </div>
              )}


              {!preferences.avoid_stairs &&
                !preferences.avoid_steep_slopes &&
                !preferences.avoid_uneven_surfaces && (

                  <div>
                    No restrictions
                  </div>

                )}

            </div>

          </div>


          {/* =================================================
              STATUS
              ================================================= */}

          <p>

            <strong>
              Status:
            </strong>{" "}

            Accessibility-aware route
            calculated

          </p>


          {/* =================================================
              NEW ROUTE
              ================================================= */}

          <button
            onClick={resetRoute}
            style={{
              marginTop: "10px",

              width: "100%",

              padding: "10px",

              border: "none",

              borderRadius: "8px",

              background: "#2563eb",

              color: "white",

              fontWeight: "bold",

              cursor: "pointer",

              fontSize: "14px",
            }}
          >

            🔄 New Route

          </button>

        </div>

      )}

    </div>

  );
}