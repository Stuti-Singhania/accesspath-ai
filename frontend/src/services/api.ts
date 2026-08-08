export interface Coordinate {
  latitude: number;
  longitude: number;
}

export interface RouteResponse {
  coordinates: Coordinate[];
  distance_meters: number;
  duration_seconds: number;
  accessibility_score: number;
}

export interface BarrierReport {
  id: string;
  latitude: number;
  longitude: number;
  barrier_type: string;
  description: string;
}

export async function getReports(): Promise<BarrierReport[]> {
  const response = await fetch(
    "http://127.0.0.1:8000/api/reports"
  );

  if (!response.ok) {
    throw new Error("Failed to fetch reports.");
  }
  return response.json();
}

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
    throw new Error("Failed to create report.");
  }
  return response.json();
}

export async function getRoute(
  start: Coordinate,
  destination: Coordinate
): Promise<RouteResponse> {
  const response = await fetch("http://127.0.0.1:8000/api/routes", {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify({
      start,
      destination,
    }),
  });

  if (!response.ok) {
    throw new Error(`Route request failed: ${response.status}`);
  }

  return response.json();
}