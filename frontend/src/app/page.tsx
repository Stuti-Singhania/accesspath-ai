"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

import {
  AccessibilityPreferences,
  Coordinate,
} from "@/services/api";


/* ============================================================
   LOAD MAP WITHOUT SSR
   ============================================================ */

const AccessibilityMap = dynamic(
  () => import("@/components/AccessibilityMap"),
  {
    ssr: false,
  }
);


/* ============================================================
   MAIN PAGE
   ============================================================ */

export default function Home() {

  /* ==========================================================
     LOCATION INPUTS
     ========================================================== */

  const [startInput, setStartInput] =
    useState("");

  const [destinationInput, setDestinationInput] =
    useState("");


  /* ==========================================================
     GEOCODED COORDINATES
     ========================================================== */

  const [requestedStart, setRequestedStart] =
    useState<Coordinate | null>(null);

  const [requestedDestination, setRequestedDestination] =
    useState<Coordinate | null>(null);


  /* ==========================================================
     ROUTE REQUEST ID
     ========================================================== */

  /*
   * This value changes only when the user presses
   * "Find Accessible Route".
   *
   * AccessibilityMap uses this as the signal to
   * calculate a new route.
   */

  const [routeRequestId, setRouteRequestId] =
    useState(0);


  /* ==========================================================
     ACCESSIBILITY PREFERENCES
     ========================================================== */

  const [preferences, setPreferences] =
    useState<AccessibilityPreferences>({
      avoid_stairs: true,
      avoid_steep_slopes: false,
      avoid_uneven_surfaces: false,
    });


  /* ==========================================================
     UI STATE
     ========================================================== */

  const [searching, setSearching] =
    useState(false);

  const [searchError, setSearchError] =
    useState<string | null>(null);


  /* ==========================================================
     GEOCODING FUNCTION
     ========================================================== */

  const geocodeLocation = async (
    location: string
  ): Promise<Coordinate> => {

    const query = location.trim();

    if (!query) {
      throw new Error(
        "Please enter both starting point and destination."
      );
    }


    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
        query
      )}`,
      {
        headers: {
          Accept: "application/json",
        },
      }
    );


    if (!response.ok) {
      throw new Error(
        "Unable to search for the location."
      );
    }


    const results = await response.json();


    if (
      !Array.isArray(results) ||
      results.length === 0
    ) {
      throw new Error(
        `Location not found: ${location}`
      );
    }


    return {
      latitude: Number(results[0].lat),
      longitude: Number(results[0].lon),
    };
  };


  /* ==========================================================
     FIND ACCESSIBLE ROUTE
     ========================================================== */

  const handleFindRoute = async () => {

    setSearching(true);

    setSearchError(null);


    try {

      /* ======================================================
         GEOCODE START
         ====================================================== */

      const startCoordinates =
        await geocodeLocation(startInput);


      /* ======================================================
         GEOCODE DESTINATION
         ====================================================== */

      const destinationCoordinates =
        await geocodeLocation(
          destinationInput
        );


      console.log(
        "START:",
        startCoordinates
      );

      console.log(
        "DESTINATION:",
        destinationCoordinates
      );


      /* ======================================================
         SEND COORDINATES TO MAP
         ====================================================== */

      setRequestedStart(
        startCoordinates
      );

      setRequestedDestination(
        destinationCoordinates
      );


      /* ======================================================
         TRIGGER ROUTE CALCULATION
         ====================================================== */

      setRouteRequestId(
        (previous) => previous + 1
      );

    } catch (error) {

      console.error(
        "Location search failed:",
        error
      );


      setSearchError(
        error instanceof Error
          ? error.message
          : "Unable to find the requested locations."
      );

    } finally {

      setSearching(false);

    }
  };


  /* ==========================================================
     RENDER
     ========================================================== */

  return (

    <main className="app">


      {/* ======================================================
          HEADER
          ====================================================== */}

      <header className="header">

        <div>

          <h1>
            ♿ AccessPath AI
          </h1>

          <p>
            Accessibility-aware navigation
          </p>

        </div>

      </header>


      {/* ======================================================
          MAIN CONTENT
          ====================================================== */}

      <section className="content">


        {/* ====================================================
            LEFT SIDEBAR
            ==================================================== */}

        <aside className="sidebar">


          <h2>
            Find an accessible route
          </h2>


          {/* ==================================================
              STARTING POINT
              ================================================== */}

          <label htmlFor="start">
            Starting point
          </label>


          <input
            id="start"
            type="text"
            value={startInput}
            onChange={(event) =>
              setStartInput(
                event.target.value
              )
            }
            placeholder="Enter starting location"
          />


          {/* ==================================================
              DESTINATION
              ================================================== */}

          <label htmlFor="destination">
            Destination
          </label>


          <input
            id="destination"
            type="text"
            value={destinationInput}
            onChange={(event) =>
              setDestinationInput(
                event.target.value
              )
            }
            placeholder="Enter destination"
          />


          {/* ==================================================
              ACCESSIBILITY PREFERENCES
              ================================================== */}

          <h3>
            Accessibility preferences
          </h3>


          {/* ==================================================
              AVOID STAIRS
              ================================================== */}

          <label className="checkbox">

            <input
              type="checkbox"
              checked={
                preferences.avoid_stairs
              }
              onChange={(event) =>
                setPreferences({
                  ...preferences,

                  avoid_stairs:
                    event.target.checked,
                })
              }
            />

            {" "}
            Avoid stairs

          </label>


          {/* ==================================================
              AVOID STEEP SLOPES
              ================================================== */}

          <label className="checkbox">

            <input
              type="checkbox"
              checked={
                preferences.avoid_steep_slopes
              }
              onChange={(event) =>
                setPreferences({
                  ...preferences,

                  avoid_steep_slopes:
                    event.target.checked,
                })
              }
            />

            {" "}
            Avoid steep slopes

          </label>


          {/* ==================================================
              AVOID UNEVEN SURFACES
              ================================================== */}

          <label className="checkbox">

            <input
              type="checkbox"
              checked={
                preferences.avoid_uneven_surfaces
              }
              onChange={(event) =>
                setPreferences({
                  ...preferences,

                  avoid_uneven_surfaces:
                    event.target.checked,
                })
              }
            />

            {" "}
            Avoid uneven surfaces

          </label>


          {/* ==================================================
              SEARCH ERROR
              ================================================== */}

          {searchError && (

            <div
              style={{
                marginTop: "12px",

                padding: "10px",

                background: "#fee2e2",

                color: "#b91c1c",

                borderRadius: "8px",

                fontSize: "13px",
              }}
            >

              ⚠ {searchError}

            </div>

          )}


          {/* ==================================================
              FIND ROUTE BUTTON
              ================================================== */}

          <button
            type="button"
            onClick={handleFindRoute}
            disabled={searching}
          >

            {searching
              ? "Finding route..."
              : "Find Accessible Route"}

          </button>


        </aside>


        {/* ====================================================
            MAP
            ==================================================== */}

        <section className="map">

          <AccessibilityMap

            preferences={
              preferences
            }

            requestedStart={
              requestedStart
            }

            requestedDestination={
              requestedDestination
            }

            routeRequestId={
              routeRequestId
            }

          />

        </section>


      </section>

    </main>
  );
}