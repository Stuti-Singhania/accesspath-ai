# ♿ AccessPath AI

> AI-powered accessibility-aware navigation for people with mobility challenges.

AccessPath AI is an open-source navigation platform designed to recommend
accessible routes based on a user's mobility requirements.

Traditional navigation systems primarily optimize routes based on distance
and travel time. AccessPath AI additionally considers accessibility factors
such as stairs, ramps, surface conditions, slopes, and temporary obstacles.

The system combines computer vision, geospatial data, accessibility-aware
routing algorithms, and crowdsourced reports to make navigation more
inclusive.

---

## 🚩 Problem

The shortest pedestrian route is not always an accessible route.

People using wheelchairs, walkers, or those with limited mobility may
encounter:

- Stairs
- Missing curb ramps
- Steep slopes
- Broken or uneven pathways
- Narrow sidewalks
- Temporary construction
- Blocked accessible paths

Most navigation systems do not provide enough real-time information about
these accessibility barriers.

---

## 💡 Solution

AccessPath AI builds accessibility into route planning.

Users will be able to:

- Find accessibility-aware routes
- Avoid stairs and inaccessible paths
- Prefer ramps and accessible entrances
- Report temporary accessibility barriers
- Upload pathway images
- Verify accessibility reports from other users
- Receive alternative routes when accessibility conditions change

Computer vision will help identify accessibility features and barriers from
user-contributed images.

---

## 🧠 How It Works

```text
User
 │
 ▼
React / Next.js Frontend
 │
 ▼
FastAPI Backend
 │
 ├───────────────┐
 ▼               ▼
Routing Engine   AI Vision Engine
 │               │
 └───────┬───────┘
         ▼
 PostgreSQL + PostGIS
         │
         ▼
Accessibility Data

## 🛠️ Tech Stack

### Frontend

* React / Next.js
* TypeScript
* Tailwind CSS
* Leaflet / MapLibre

### Backend

* Python
* FastAPI

### AI & Computer Vision

* PyTorch
* YOLO
* OpenCV

### Routing & Geospatial

* A* / Dijkstra's Algorithm
* NetworkX
* OpenStreetMap

### Database

* PostgreSQL
* PostGIS

### DevOps

* Git
* GitHub
* Docker
* GitHub Actions

---

## 🚀 Development Roadmap

### Phase 1 — Core MVP

* [ ] Set up FastAPI backend
* [ ] Set up frontend
* [ ] Add interactive map
* [ ] Allow source and destination selection
* [ ] Display a basic pedestrian route

### Phase 2 — Accessibility Routing

* [ ] Create accessibility scoring system
* [ ] Implement accessibility-aware route calculation
* [ ] Add mobility preferences
* [ ] Avoid stairs for wheelchair-accessible routes

### Phase 3 — AI Vision

* [ ] Build and annotate accessibility image dataset
* [ ] Detect stairs and ramps
* [ ] Detect pathway obstacles
* [ ] Analyze pathway surface conditions

### Phase 4 — Crowdsourcing

* [ ] Allow accessibility issue reporting
* [ ] Support geotagged image uploads
* [ ] Add community verification
* [ ] Use active reports during route calculation

### Phase 5 — Production

* [ ] Add authentication
* [ ] Add automated testing
* [ ] Dockerize services
* [ ] Set up CI/CD
* [ ] Deploy the application

---

## 🌱 Project Status

**AccessPath AI is currently under active development.**

Current milestone:

> **v0.1 — Build the basic map and pedestrian routing pipeline.**

The initial version will allow users to select a source and destination and view a pedestrian route. Accessibility-aware routing and AI-based barrier detection will be introduced incrementally in later versions.

---

## 🤝 Contributing

AccessPath AI is being developed as an open-source project.

Contributions related to accessibility, AI/ML, computer vision, geospatial routing, frontend development, backend development, testing, and documentation are welcome.

Contribution guidelines will be added in `CONTRIBUTING.md`.

---

## 📄 License

This project is licensed under the Apache License 2.0.
