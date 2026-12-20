# Wayfare Backend — Django + DRF + SQLite

A production-shaped REST API for the Wayfare AI Travel Planner. Serves real data imported
from `../datasets/destinations.csv` and `../datasets/google_hotel_data_clean_v2.csv` — **no
dummy data**.

## Tech stack

- Python 3.9+ (tested on 3.9.7) + Django 4.2 LTS
- Django REST Framework
- SQLite (default Django DB, zero config)
- JWT auth via `djangorestframework-simplejwt`
- `django-cors-headers` for the React frontend
- `django-filter` for search/filter query params
- Gemini AI (`google-generativeai`) — powers the "Generate Trip" itinerary feature; see
  `api/ai.py` and the Gemini AI section below for setup

## 1. Setup

Requires Python 3.9 or later (pinned dependency versions below are verified compatible with
Python 3.9.7 and Django 4.2 LTS).

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # edit values if needed
```

## 2. Migrate the database

```bash
python manage.py makemigrations
python manage.py migrate
```

This creates `backend/db.sqlite3` — no external database server required.

## 3. Import the datasets

The importer reads from `<project_root>/datasets/*.csv` (i.e. one level above `backend/`)
by default. Run the combined command (imports hotels first, then destinations so budgets can
be derived from real hotel prices):

```bash
python manage.py import_all
```

Or run them individually:

```bash
python manage.py import_hotels
python manage.py import_destinations
```

Both commands accept `--file /custom/path.csv` if your CSVs live elsewhere. `import_hotels`
also accepts `--flush` to wipe existing hotel rows before re-importing (avoids duplicates on
re-run).

**A note on `Destination.estimated_budget`:** the source `destinations.csv` has no price
column. Rather than invent one, `import_destinations` derives it from the *real* hotel
dataset — it looks for hotel city names that appear inside a destination's state/district
text and averages those hotels' nightly prices. About 17% of destinations get a match today;
the rest are left `null` (shown as "budget varies" in the UI) rather than guessed.

## 4. Create an admin user (optional, for `/admin/`)

```bash
python manage.py createsuperuser
```

## 5. Run the server

```bash
python manage.py runserver
```

API is now live at `http://127.0.0.1:8000/api/`. Django admin at `http://127.0.0.1:8000/admin/`.

## Project structure

```
backend/
  manage.py
  requirements.txt
  .env.example
  travel_planner/        # Django project (settings, root urls, wsgi/asgi)
  planner/                # Models + admin + data-import management commands
    models.py             # Destination, Hotel, UserProfile, Trip, SavedTrip
    admin.py
    management/commands/
      import_destinations.py
      import_hotels.py
      import_all.py       # convenience: runs both, in the right order
  api/                    # REST layer (serializers, views, urls, filters)
    serializers.py
    filters.py             # django-filter FilterSets (state, budget, activities, season, city, rating, price, amenities...)
    views.py
    urls.py
    pagination.py
    ai.py                  # Gemini integration - builds the prompt, calls the API, returns JSON
```

## REST API reference

All endpoints are prefixed with `/api/`.

### Auth

| Method | Endpoint            | Auth | Description |
|--------|----------------------|------|--------------|
| POST   | `/auth/register/`    | none | Create account, returns `{ user, access, refresh }` |
| POST   | `/auth/login/`       | none | Login with username-or-email + password, returns `{ user, access, refresh }` |
| POST   | `/auth/refresh/`     | none | Exchange a refresh token for a new access token |
| GET    | `/auth/me/`          | JWT  | Current user + profile |
| PATCH  | `/auth/me/`          | JWT  | Update name/email/profile fields |

### Destinations

| Method | Endpoint                    | Description |
|--------|------------------------------|--------------|
| GET    | `/destinations/`             | List, paginated, filterable, searchable |
| GET    | `/destinations/{id}/`        | Detail (includes matched real hotels) |
| GET    | `/destination/{id}/`         | Same detail view, singular alias |
| GET    | `/meta/destination-filters/` | Real states / trip types / activities / seasons / budget range, for building filter UIs |

Query params on `/destinations/`:
`search`, `state`, `district`, `region`, `trip_type`, `activities` (comma-separated, AND
match), `season`, `budget_min`, `budget_max`, `popularity_min`, `ordering`
(`popularity_score`, `estimated_budget`, `state`, prefix `-` for descending), `page`,
`page_size`.

### Hotels

| Method | Endpoint               | Description |
|--------|-------------------------|--------------|
| GET    | `/hotels/`               | List, paginated, filterable, searchable |
| GET    | `/hotels/{id}/`          | Detail |
| GET    | `/hotel/{id}/`           | Same detail view, singular alias |
| GET    | `/meta/hotel-filters/`   | Real cities / amenities / price range |

Query params on `/hotels/`: `search`, `city`, `rating_min`, `price_min`, `price_max`,
`amenities` (comma-separated, AND match), `ordering` (`price`, `rating`, `hotel_name`),
`page`, `page_size`.

### Trips & saved trips (require JWT)

| Method | Endpoint             | Description |
|--------|-----------------------|--------------|
| GET    | `/trips/`             | Current user's trip request history |
| POST   | `/trips/`             | Create a trip request and generate its itinerary via Gemini (see below) |
| GET    | `/trips/{id}/`        | Detail |
| POST   | `/trips/{id}/regenerate/` | Re-run Gemini generation for an existing trip (e.g. retry after failure) |
| GET    | `/saved-trips/`       | Current user's saved/bookmarked trips |
| POST   | `/saved-trips/`       | Save a trip |
| DELETE | `/saved-trips/{id}/`  | Remove a saved trip |

Send `Authorization: Bearer <access_token>` on all of the above.

## CORS

`CORS_ALLOWED_ORIGINS` in `.env` defaults to `http://localhost:5173,http://127.0.0.1:5173,
http://localhost:3000` — the Vite dev server's default ports. Add your deployed frontend
origin there for production.

## Connecting the React frontend

The frontend expects `VITE_API_URL` (see `frontend/.env`) to point at this API, e.g.
`http://127.0.0.1:8000/api`. Start this backend first, then `npm run dev` in `frontend/` —
see the top-level README for the full combined run instructions.

## Gemini AI — "Generate Trip" itinerary feature

`POST /api/trips/` now does two things in one call: it saves the trip request, and
synchronously asks Gemini (`api/ai.py`) to generate a full itinerary, storing the result on
the same row (`itinerary_json`, `status`).

**Setup:**
1. Get a free API key from [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Set `GEMINI_API_KEY=<your key>` in `backend/.env`.
3. (Optional) `GEMINI_MODEL` defaults to `gemini-flash-latest`, an alias Google keeps pointed
   at their current recommended Flash model, so this project doesn't break when a specific
   model version is deprecated. Override it in `.env` if you want a specific model.

**Response shape** (`Trip.itinerary_json`, present once `status == "generated"`):
```json
{
  "trip_overview": "...",
  "itinerary": [
    { "day": 1, "title": "...", "morning": "...", "afternoon": "...", "evening": "..." }
  ],
  "recommended_attractions": ["..."],
  "hotel_suggestions": [{ "name": "...", "price_range": "...", "notes": "..." }],
  "food_recommendations": ["..."],
  "local_transport": ["..."],
  "estimated_daily_budget": "...",
  "travel_tips": ["..."]
}
```

**Failure handling:** if `GEMINI_API_KEY` is missing, the Gemini request fails, or the
response can't be parsed, the trip is still saved (so nothing 500s) with
`status: "failed"` and `itinerary_json: {"error": "<human-readable message>"}`. The frontend
shows that message with a "Try again" button, which calls
`POST /api/trips/{id}/regenerate/` — an additive endpoint that re-runs generation for an
existing trip without creating a duplicate row.
