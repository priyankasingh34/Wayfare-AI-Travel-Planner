import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Sparkles, ArrowRight, Bookmark, PlusCircle, Compass, MapPinOff } from 'lucide-react'
import Navbar from '../components/layout/Navbar.jsx'
import Footer from '../components/layout/Footer.jsx'
import SearchBar from '../components/common/SearchBar.jsx'
import DestinationCard from '../components/cards/DestinationCard.jsx'
import TripCard from '../components/cards/TripCard.jsx'
import WeatherCard from '../components/cards/WeatherCard.jsx'
import BudgetCard from '../components/cards/BudgetCard.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import LoadingSpinner from '../components/common/LoadingSpinner.jsx'
import { fetchDestinations } from '../lib/destinations.js'
import { mapDestinationForCard } from '../lib/adapters.js'
import { fetchSavedTrips } from '../lib/trips.js'
import { fetchMe, getStoredUser, isAuthenticated } from '../lib/auth.js'
import { weatherSnapshot, budgetSummary } from '../data/misc.js'

export default function Dashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState(getStoredUser())
  const [popular, setPopular] = useState([])
  const [more, setMore] = useState([])
  const [savedTrips, setSavedTrips] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isAuthenticated()) {
      fetchMe().then(setUser).catch(() => {})
    }

    setLoading(true)
    setError('')
    Promise.all([
      fetchDestinations({ ordering: '-popularity_score', page_size: 8 }),
      isAuthenticated() ? fetchSavedTrips().catch(() => ({ results: [] })) : Promise.resolve({ results: [] })
    ])
      .then(([destData, savedData]) => {
        const mapped = (destData.results || []).map(mapDestinationForCard)
        setPopular(mapped.slice(0, 4))
        setMore(mapped.slice(4, 8))
        setSavedTrips(savedData.results || savedData || [])
      })
      .catch(() => setError('Unable to fetch destinations.'))
      .finally(() => setLoading(false))
  }, [])

  const displayName = user?.first_name || user?.username || 'Traveler'

  return (
    <div className="min-h-screen bg-sand-200">
      <Navbar />

      <div className="container-page py-8 sm:py-10">
        {/* Welcome card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-xl3 bg-ink-800 p-8 text-white sm:p-10"
        >
          <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full bg-teal-500/25 blur-3xl" />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full border-2 border-white/30 bg-white/10">
                <Compass size={26} />
              </span>
              <div>
                <p className="label-eyebrow text-gold-300">Welcome back</p>
                <h1 className="mt-1 font-display text-2xl font-semibold sm:text-3xl">
                  {displayName}
                </h1>
                <p className="mt-1 text-sm text-white/70">
                  {savedTrips.length} saved trip{savedTrips.length === 1 ? '' : 's'}
                </p>
              </div>
            </div>
            <Link to="/planner" className="btn-gold whitespace-nowrap">
              <Sparkles size={16} />
              Plan a new trip
            </Link>
          </div>

          <div className="relative mt-8">
            <SearchBar onSearch={() => navigate('/destinations')} compact />
          </div>
        </motion.div>

        {loading ? (
          <div className="mt-10">
            <LoadingSpinner label="Loading your dashboard" size="lg" />
          </div>
        ) : error ? (
          <div className="mt-10">
            <EmptyState icon={MapPinOff} title="Something went wrong" description={error} />
          </div>
        ) : (
          <>
            {/* Main grid */}
            <div className="mt-10 grid gap-8 lg:grid-cols-3">
              <div className="space-y-10 lg:col-span-2">
                {/* Popular destinations */}
                <section>
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-xl font-semibold text-ink-800">
                      Popular destinations
                    </h2>
                    <Link
                      to="/destinations"
                      className="flex items-center gap-1 text-sm font-semibold text-teal-600 hover:text-teal-700"
                    >
                      See all <ArrowRight size={14} />
                    </Link>
                  </div>
                  <div className="mt-5 grid gap-5 sm:grid-cols-2">
                    {popular.map((d, i) => (
                      <DestinationCard destination={d} key={d.id} index={i} />
                    ))}
                  </div>
                </section>

                {/* More destinations */}
                {more.length > 0 && (
                  <section>
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-xl font-semibold text-ink-800">
                        More to explore
                      </h2>
                    </div>
                    <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {more.map((d, i) => (
                        <TripCard
                          trip={{
                            id: d.id,
                            title: d.name,
                            destination: d.state,
                            image: d.image,
                            days: 3,
                            priceFrom: d.priceFrom || 0,
                            matchScore: d.popularity
                          }}
                          key={d.id}
                          index={i}
                          variant="recommended"
                        />
                      ))}
                    </div>
                  </section>
                )}
              </div>

              {/* Sidebar - weather/budget are illustrative widgets, not part of the provided datasets */}
              <div className="space-y-6">
                <WeatherCard weather={weatherSnapshot} />
                <BudgetCard budget={budgetSummary} />
              </div>
            </div>

            {/* Saved trips */}
            <section className="mt-10">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-ink-800">
                  <Bookmark size={18} className="text-teal-500" />
                  Saved trips
                </h2>
                <Link
                  to="/planner"
                  className="flex items-center gap-1 text-sm font-semibold text-teal-600 hover:text-teal-700"
                >
                  <PlusCircle size={15} /> New trip
                </Link>
              </div>

              {!isAuthenticated() ? (
                <div className="mt-5">
                  <EmptyState
                    icon={Bookmark}
                    title="Log in to see your saved trips"
                    description="Create an account or log in to save destinations and see them here."
                    action={
                      <Link to="/login" className="btn-primary">
                        Log in
                      </Link>
                    }
                  />
                </div>
              ) : savedTrips.length > 0 ? (
                <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {savedTrips.map((t, i) => (
                    <TripCard
                      trip={{
                        id: t.id,
                        title: t.title,
                        destination: t.title,
                        image: t.image_url || 'https://source.unsplash.com/800x600/?india,travel',
                        days: t.days,
                        travelers: t.travelers,
                        budget: t.budget,
                        status: t.status
                      }}
                      key={t.id}
                      index={i}
                      variant="saved"
                    />
                  ))}
                </div>
              ) : (
                <div className="mt-5">
                  <EmptyState
                    icon={Bookmark}
                    title="No saved trips yet"
                    description="Trips you save from a destination page will show up here."
                    action={
                      <Link to="/destinations" className="btn-primary">
                        Explore destinations
                      </Link>
                    }
                  />
                </div>
              )}
            </section>
          </>
        )}
      </div>

      <Footer />
    </div>
  )
}
