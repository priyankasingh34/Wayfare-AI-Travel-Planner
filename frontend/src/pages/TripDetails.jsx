import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  ArrowLeft,
  MapPin,
  Compass,
  Star,
  Gem,
  Bed,
  Ticket,
  Wallet,
  Map as MapIcon,
  Share2,
  Heart,
  Sun,
  Plane,
  Train,
  Route as RouteIcon
} from 'lucide-react'
import Navbar from '../components/layout/Navbar.jsx'
import Footer from '../components/layout/Footer.jsx'
import LoadingSpinner from '../components/common/LoadingSpinner.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import { fetchDestination } from '../lib/destinations.js'
import { saveTrip } from '../lib/trips.js'
import { isAuthenticated } from '../lib/auth.js'

export default function TripDetails() {
  const { tripId } = useParams()
  const [destination, setDestination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setLoading(true)
    fetchDestination(tripId)
      .then(setDestination)
      .catch(() => setError('Could not find that destination. It may have been removed.'))
      .finally(() => setLoading(false))
  }, [tripId])

  const handleSave = async () => {
    if (!destination) return
    if (!isAuthenticated()) {
      window.location.href = '/login'
      return
    }
    try {
      await saveTrip({
        destination: destination.id,
        title: destination.district || destination.state,
        image_url: `https://source.unsplash.com/800x600/?${encodeURIComponent(destination.state)},india`,
        days: 3,
        travelers: 1,
        budget: destination.estimated_budget || 0,
        status: 'Planned'
      })
      setSaved(true)
    } catch {
      // silently ignore - user may not be authenticated with a valid token
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-sand-200">
        <Navbar />
        <div className="container-page py-16">
          <LoadingSpinner label="Loading destination" size="lg" />
        </div>
        <Footer />
      </div>
    )
  }

  if (error || !destination) {
    return (
      <div className="min-h-screen bg-sand-200">
        <Navbar />
        <div className="container-page py-16">
          <EmptyState
            icon={MapPin}
            title="Destination not found"
            description={error}
            action={
              <Link to="/destinations" className="btn-primary">
                Back to destinations
              </Link>
            }
          />
        </div>
        <Footer />
      </div>
    )
  }

  const title = destination.district ? destination.district.split(',')[0].trim() : destination.state
  const heroImage = `https://source.unsplash.com/1600x900/?${encodeURIComponent(destination.state)},india,travel`

  return (
    <div className="min-h-screen bg-sand-200">
      <Navbar />

      {/* Hero */}
      <div className="relative h-72 w-full overflow-hidden sm:h-80">
        <img src={heroImage} alt={title} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-900/80 via-ink-900/20 to-ink-900/40" />
        <div className="container-page relative flex h-full flex-col justify-between py-6">
          <Link
            to="/destinations"
            className="flex w-fit items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-semibold text-white backdrop-blur hover:bg-white/25"
          >
            <ArrowLeft size={14} /> Back to destinations
          </Link>
          <div className="flex flex-wrap items-end justify-between gap-4 text-white">
            <div>
              <p className="label-eyebrow text-gold-300">{destination.region}</p>
              <h1 className="mt-1 font-display text-3xl font-semibold sm:text-4xl">{title}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-white/80">
                <span className="flex items-center gap-1.5">
                  <MapPin size={14} /> {destination.state}
                </span>
                <span className="flex items-center gap-1.5">
                  <Sun size={14} /> Best: {destination.best_seasons || 'Year-round'}
                </span>
                <span className="flex items-center gap-1.5">
                  <Compass size={14} /> Popularity {destination.popularity_score}/10
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleSave}
                className={`grid h-10 w-10 place-items-center rounded-full backdrop-blur transition-colors ${
                  saved ? 'bg-gold-400 text-ink-900' : 'bg-white/15 text-white hover:bg-white/25'
                }`}
                title={saved ? 'Saved to your trips' : 'Save this trip'}
              >
                <Heart size={16} className={saved ? 'fill-ink-900' : ''} />
              </button>
              <button className="grid h-10 w-10 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25">
                <Share2 size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container-page py-10">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-8 lg:col-span-2">
            {/* Trip types & activities */}
            <div className="card-surface p-6 sm:p-8">
              <h2 className="font-display text-xl font-semibold text-ink-800">
                Trip types &amp; activities
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {destination.trip_types.map((t) => (
                  <span
                    key={t}
                    className="rounded-full bg-teal-50 px-3 py-1.5 text-xs font-medium text-teal-600"
                  >
                    {t}
                  </span>
                ))}
              </div>
              <div className="mt-5 space-y-2.5">
                {destination.activities.map((a, i) => (
                  <div key={i} className="flex items-start gap-3 rounded-xl bg-sand-100 px-3.5 py-2.5">
                    <Ticket size={15} className="mt-0.5 shrink-0 text-teal-500" />
                    <p className="text-sm text-ink-700">{a}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Primary attractions */}
            <div className="card-surface p-6 sm:p-8">
              <h2 className="font-display text-xl font-semibold text-ink-800">
                Primary attractions
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {destination.primary_attractions.map((a) => (
                  <div key={a} className="flex items-center gap-2.5 rounded-xl border border-ink-50 px-3.5 py-2.5">
                    <MapPin size={14} className="shrink-0 text-teal-500" />
                    <p className="text-sm text-ink-700">{a}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Hidden gems */}
            <div className="card-surface p-6 sm:p-8">
              <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-ink-800">
                <Gem size={18} className="text-gold-500" />
                Hidden gems
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {destination.hidden_gems.map((g) => (
                  <div key={g} className="rounded-xl border border-gold-100 bg-gold-50 p-4">
                    <p className="text-sm font-medium text-ink-800">{g}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Map placeholder */}
            <div className="card-surface overflow-hidden">
              <div className="flex items-center gap-2 border-b border-ink-50 p-5">
                <MapIcon size={17} className="text-teal-500" />
                <h2 className="font-display text-lg font-semibold text-ink-800">Location</h2>
              </div>
              <div className="relative flex h-64 items-center justify-center bg-[radial-gradient(circle_at_1px_1px,#CBD9E5_1px,transparent_1px)] bg-[length:18px_18px]">
                <div className="flex flex-col items-center gap-2 text-center text-ink-300">
                  <MapIcon size={32} />
                  <p className="text-sm font-medium">Interactive map coming soon</p>
                  {destination.latitude && destination.longitude && (
                    <p className="text-xs">
                      {destination.latitude.toFixed(2)}, {destination.longitude.toFixed(2)}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Suggested hotels (real, matched by city) */}
            <div className="card-surface p-5">
              <div className="flex items-center gap-2">
                <Bed size={15} className="text-teal-500" />
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">
                  Suggested stays
                </p>
              </div>
              {destination.hotels?.length > 0 ? (
                <div className="mt-4 space-y-3">
                  {destination.hotels.map((h) => (
                    <div key={h.id} className="flex items-center justify-between gap-3 rounded-xl bg-sand-100 p-3">
                      <div>
                        <p className="text-sm font-semibold text-ink-800">{h.hotel_name}</p>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-gold-500">
                          <Star size={11} className="fill-gold-400" /> {h.rating}
                        </p>
                      </div>
                      <p className="shrink-0 text-sm font-semibold text-ink-700">
                        ₹{h.price?.toLocaleString('en-IN')}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-ink-400">
                  No exact hotel-city match found in the dataset for this destination yet.
                </p>
              )}
              <Link to="/hotels" className="btn-primary mt-4 w-full">
                Browse all hotels
              </Link>
            </div>

            {/* Budget */}
            <div className="card-surface p-5">
              <div className="flex items-center gap-2">
                <Wallet size={15} className="text-teal-500" />
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">
                  Estimated budget
                </p>
              </div>
              <p className="mt-2 font-display text-2xl font-semibold text-ink-800">
                {destination.estimated_budget
                  ? `₹${destination.estimated_budget.toLocaleString('en-IN')}`
                  : 'Varies'}
              </p>
              <p className="text-xs text-ink-400">
                {destination.estimated_budget
                  ? 'Derived from average nearby hotel prices, per night'
                  : 'No matching hotel-city data for this destination'}
              </p>
            </div>

            {/* Practical info */}
            <div className="card-surface p-5 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">
                Good to know
              </p>
              <InfoRow icon={Sun} label="Peak season" value={destination.peak_tourist_season} />
              <InfoRow icon={Sun} label="Off season" value={destination.off_season} />
              <InfoRow icon={Plane} label="Nearest airport" value={destination.nearest_airport} />
              <InfoRow icon={Train} label="Nearest railway" value={destination.nearest_railway} />
              <InfoRow icon={RouteIcon} label="Road connectivity" value={destination.road_connectivity} />
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}

function InfoRow({ icon: Icon, label, value }) {
  if (!value) return null
  return (
    <div className="flex items-start gap-2.5 text-sm">
      <Icon size={14} className="mt-0.5 shrink-0 text-teal-500" />
      <div>
        <p className="text-xs text-ink-400">{label}</p>
        <p className="text-ink-700">{value}</p>
      </div>
    </div>
  )
}
