export interface Coordinate {
  latitude: number;
  longitude: number;
}


// ============================================================
// ACCESSIBILITY PREFERENCES
// ============================================================

export interface AccessibilityPreferences {
  avoid_stairs: boolean;
  avoid_steep_slopes: boolean;
  avoid_uneven_surfaces: boolean;
}


// ============================================================
// NORMAL ROUTE RESPONSE
// ============================================================

export interface RouteResponse {
  coordinates: Coordinate[];
  distance_meters: number;
  duration_seconds: number;
  accessibility_score: number;
}


// ============================================================
// BARRIER REPORT
// ============================================================

export interface BarrierReport {
  id: string;
  latitude: number;
  longitude: number;
  barrier_type: string;
  description: string;
}


// ============================================================
// GET REPORTS
// ============================================================

export async function getReports(): Promise<BarrierReport[]> {
  const response = await fetch(
    "http://127.0.0.1:8000/api/reports"
  );

  if (!response.ok) {
    throw new Error(
      `Failed to fetch reports: ${response.status}`
    );
  }

  return response.json();
}


// ============================================================
// CREATE REPORT
// ============================================================

export async function createReport(
  report: Omit<BarrierReport, "id">
): Promise<BarrierReport> {
  const response = await fetch(
    "http://127.0.0.1:8000/api/reports",
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify(report),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `Failed to create report: ${response.status} ${errorText}`
    );
  }

  return response.json();
}


// ============================================================
// NORMAL ROUTE
// ============================================================

export async function getRoute(
  start: Coordinate,
  destination: Coordinate
): Promise<RouteResponse> {
  const response = await fetch(
    "http://127.0.0.1:8000/api/routes",
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        start,
        destination,
      }),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `Route request failed: ${response.status} ${errorText}`
    );
  }

  return response.json();
}


// ============================================================
// LOCAL ACCESSIBILITY ROUTE RESPONSE
// ============================================================

export interface LocalRouteResponse {
  coordinates: Coordinate[];

  node_count: number;

  distance_meters: number;

  duration_seconds: number;

  accessibility_score: number;
}


// ============================================================
// LOCAL ACCESSIBILITY ROUTE
// ============================================================

export async function getLocalRoute(
  start: Coordinate,
  destination: Coordinate,
  preferences: AccessibilityPreferences
): Promise<LocalRouteResponse> {
  const response = await fetch(
    "http://127.0.0.1:8000/api/local-route",
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        start,
        destination,
        preferences,
      }),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `Local route calculation failed: ${response.status} ${errorText}`
    );
  }

  return response.json();
}