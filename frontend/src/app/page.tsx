"use client";

import dynamic from "next/dynamic";

const AccessibilityMap = dynamic(
  () => import("@/components/AccessibilityMap"),
  {
    ssr: false,
  }
);

export default function Home() {
  return (
    <main className="app">
      <header className="header">
        <div>
          <h1>♿ AccessPath AI</h1>
          <p>Accessibility-aware navigation</p>
        </div>
      </header>

      <section className="content">
        <aside className="sidebar">
          <h2>Find an accessible route</h2>

          <label htmlFor="start">Starting point</label>
          <input
            id="start"
            type="text"
            placeholder="Enter starting location"
          />

          <label htmlFor="destination">Destination</label>
          <input
            id="destination"
            type="text"
            placeholder="Enter destination"
          />

          <h3>Accessibility preferences</h3>

          <label className="checkbox">
            <input type="checkbox" defaultChecked />
            Avoid stairs
          </label>

          <label className="checkbox">
            <input type="checkbox" />
            Avoid steep slopes
          </label>

          <label className="checkbox">
            <input type="checkbox" />
            Avoid uneven surfaces
          </label>

          <button type="button">Find Accessible Route</button>
        </aside>

        <section className="map">
          <AccessibilityMap />
        </section>
      </section>
    </main>
  );
}