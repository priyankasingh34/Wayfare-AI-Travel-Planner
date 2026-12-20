# AI Travel Planner (Wayfare)

A full-stack AI travel planner: a React frontend and a Django REST API backend, backed by
real destination and hotel datasets in SQLite.

```
AI-TRAVEL-PLANNER/
  frontend/     React + Vite + Tailwind + React Router + Framer Motion
  backend/      Django + DRF + SQLite + JWT
  datasets/
    destinations.csv
    google_hotel_data_clean_v2.csv
```

## Quick start (both servers)

You need two terminals — the backend and frontend run independently.

### Terminal 1 — Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate            # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env

python manage.py makemigrations
python manage.py migrate
python manage.py import_all         # imports both CSVs from ../datasets

python manage.py runserver          # http://127.0.0.1:8000
```

### Terminal 2 — Frontend

```bash
cd frontend
npm install
npm run dev                         # http://localhost:5173
```

Open `http://localhost:5173`. The frontend is pre-configured (`frontend/.env`,
`VITE_API_URL`) to call the backend at `http://127.0.0.1:8000/api`.

## What's real vs. illustrative

Everything under Destinations, Hotels, destination detail pages, registration/login, and
trip history/saved-trips is backed by the real Django API and the two CSV datasets — nothing
there is hardcoded mock JSON anymore.

One thing remains intentionally illustrative because it isn't part of the provided datasets:

- **Weather & budget-summary widgets on the Dashboard** — no weather or personal-spend
  dataset was provided, so these stay as sample widgets (see `frontend/src/data/misc.js`).

The AI Planner's "Generate Trip" button is fully live: it calls Google Gemini via the
backend and renders a real, structured day-by-day itinerary — see
`backend/README.md#gemini-ai--generate-trip-itinerary-feature` for setup (you need a free
`GEMINI_API_KEY`).

## Full documentation

- [`backend/README.md`](backend/README.md) — full API reference, all endpoints, filters,
  management commands, folder structure.
- [`frontend/README.md`](frontend/README.md) — frontend structure and component/pages
  overview.

## Datasets

- `datasets/destinations.csv` — 100 Indian destinations with state/district, activities,
  primary attractions, hidden gems, best/off seasons, accessibility, and transport info.
- `datasets/google_hotel_data_clean_v2.csv` — 1,101 hotels across 51 Indian cities with
  rating, price, and feature/amenity tags.

Both are imported verbatim into SQLite by `backend/planner/management/commands/`. The one
derived field is `Destination.estimated_budget`, computed from real hotel prices where a
city match exists — documented in `backend/README.md`.
