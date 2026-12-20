# Wayfare — AI Travel Planner (Frontend)

React + Vite + Tailwind CSS + React Router + Framer Motion + Lucide Icons. Talks to the
Django REST API in `../backend` for all destination, hotel, auth, and trip data.

## Getting started

The backend must be running first (see `../backend/README.md` or the top-level README).

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

`.env` sets the API base URL:

```
VITE_API_URL=http://127.0.0.1:8000/api
```

To build for production:

```bash
npm run build
npm run preview
```

## Folder structure

```
src/
  components/
    layout/         Navbar (auth-aware), Footer
    common/          SearchBar, FilterSidebar, LoadingSpinner, EmptyState
    cards/           DestinationCard, HotelCard, TripCard, WeatherCard, BudgetCard
  lib/               API layer
    api.js           axios instance, JWT attach + refresh-on-401
    auth.js          register / login / logout / fetchMe
    destinations.js  fetchDestinations, fetchDestination, fetchDestinationFilterOptions
    hotels.js        fetchHotels, fetchHotel, fetchHotelFilterOptions
    trips.js         fetchTrips, createTrip, fetchSavedTrips, saveTrip, deleteSavedTrip
    adapters.js      maps real API response shapes onto the existing card components
  data/
    misc.js          Illustrative-only data with no dataset equivalent (testimonials,
                     dashboard weather/budget widgets) — see top-level README
  pages/             One file per route
  App.jsx            Route definitions
  main.jsx           App entry point
  index.css          Tailwind layers + shared utility classes
```

## Pages / routes

| Route            | Page          | Data source |
| ----------------- | ------------- | ----------- |
| `/`               | Landing       | Real destinations (top by popularity) + illustrative testimonials |
| `/login`          | Login         | Real JWT login |
| `/register`       | Register      | Real registration |
| `/dashboard`      | Dashboard     | Real destinations + real saved trips; illustrative weather/budget widgets |
| `/planner`        | AI Planner    | Saves a real `Trip` record via the API (no AI generation yet) |
| `/destinations`   | Destinations  | Real, server-filtered destinations |
| `/hotels`         | Hotels        | Real, server-filtered hotels |
| `/trip/:tripId`   | Destination details | Real destination detail + matched real hotels |
| `/profile`        | Profile       | Real user + real saved trips |

## Auth flow

JWT access/refresh tokens are stored in `localStorage` (`src/lib/api.js`). The axios
instance attaches the access token to every request and, on a 401, automatically tries a
refresh before retrying the original request once. `Navbar` reflects login state and
exposes a working logout.

## Notes

- Destinations and hotels have no image column in the source CSVs, so card images use a
  deterministic Unsplash query keyed off the real state/hotel-city name (`src/lib/adapters.js`)
  rather than an invented photo library.
- `Destination.estimated_budget` is `null` for ~80% of destinations (no price column in the
  source data) — the UI shows "Budget varies" in that case instead of a fabricated number.
- Design tokens (colors, type) live in `tailwind.config.js` under `theme.extend`.
- Fully responsive from mobile to desktop; navbar collapses into a mobile menu.
