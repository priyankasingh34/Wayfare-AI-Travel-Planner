import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { MapPinOff, SlidersHorizontal, X } from 'lucide-react'
import Navbar from '../components/layout/Navbar.jsx'
import Footer from '../components/layout/Footer.jsx'
import SearchBar from '../components/common/SearchBar.jsx'
import FilterSidebar from '../components/common/FilterSidebar.jsx'
import DestinationCard from '../components/cards/DestinationCard.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import LoadingSpinner from '../components/common/LoadingSpinner.jsx'
import { fetchDestinations, fetchDestinationFilterOptions } from '../lib/destinations.js'
import { mapDestinationForCard } from '../lib/adapters.js'

const DEFAULT_SEASONS = ['Any Season']

export default function Destinations() {
  const [query, setQuery] = useState('')
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [filters, setFilters] = useState({
    state: 'All States',
    budget: 60000,
    activities: [],
    season: 'Any Season'
  })

  const [filterOptions, setFilterOptions] = useState({ states: [], activities: [], seasons: [] })
  const [destinations, setDestinations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Load real filter option values (states/activities/seasons) once.
  useEffect(() => {
    fetchDestinationFilterOptions()
      .then((data) =>
        setFilterOptions({
          states: ['All States', ...data.states],
          activities: data.activities,
          seasons: [...DEFAULT_SEASONS, ...data.seasons]
        })
      )
      .catch(() => {})
  }, [])

  const loadDestinations = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = {}
      if (query) params.search = query
      if (filters.state && filters.state !== 'All States') params.state = filters.state
      if (filters.budget) params.budget_max = filters.budget
      if (filters.activities?.length) params.activities = filters.activities.join(',')
      if (filters.season && filters.season !== 'Any Season') params.season = filters.season
      params.page_size = 24

      const data = await fetchDestinations(params)
      setDestinations((data.results || []).map(mapDestinationForCard))
    } catch (err) {
      setError('Could not load destinations from the server. Is the Django backend running?')
    } finally {
      setLoading(false)
    }
  }, [query, filters])

  useEffect(() => {
    loadDestinations()
  }, [loadDestinations])

  const resetFilters = () =>
    setFilters({ state: 'All States', budget: 60000, activities: [], season: 'Any Season' })

  return (
    <div className="min-h-screen bg-sand-200">
      <Navbar />

      <div className="border-b border-ink-100 bg-white py-10">
        <div className="container-page">
          <p className="label-eyebrow">Explore</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink-800 sm:text-4xl">
            Find your next destination
          </h1>
          <p className="mt-2 max-w-xl text-sm text-ink-500">
            Filter by state, budget, and activities to find places that match your travel style.
            Data is pulled live from the destinations dataset.
          </p>
          <div className="mt-6">
            <SearchBar onSearch={({ destination }) => setQuery(destination)} />
          </div>
        </div>
      </div>

      <div className="container-page py-10">
        <div className="flex items-center justify-between lg:hidden">
          <p className="text-sm font-semibold text-ink-600">
            {loading ? 'Loading…' : `${destinations.length} destinations`}
          </p>
          <button
            onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
            className="flex items-center gap-2 rounded-full border border-ink-100 bg-white px-4 py-2 text-xs font-semibold text-ink-600"
          >
            {mobileFiltersOpen ? <X size={14} /> : <SlidersHorizontal size={14} />}
            Filters
          </button>
        </div>

        <div className="mt-4 grid gap-8 lg:mt-0 lg:grid-cols-[280px_1fr]">
          <div className={`${mobileFiltersOpen ? 'block' : 'hidden'} lg:block`}>
            <FilterSidebar
              states={filterOptions.states.length ? filterOptions.states : ['All States']}
              activities={filterOptions.activities}
              seasons={filterOptions.seasons.length ? filterOptions.seasons : DEFAULT_SEASONS}
              filters={filters}
              onChange={setFilters}
              onReset={resetFilters}
              className="lg:sticky lg:top-24"
            />
          </div>

          <div>
            <p className="mb-5 hidden text-sm font-semibold text-ink-600 lg:block">
              {loading ? 'Loading…' : `${destinations.length} destinations found`}
            </p>

            {loading ? (
              <LoadingSpinner label="Fetching destinations" size="lg" />
            ) : error ? (
              <EmptyState icon={MapPinOff} title="Something went wrong" description={error} />
            ) : destinations.length > 0 ? (
              <motion.div layout className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {destinations.map((d, i) => (
                  <DestinationCard destination={d} key={d.id} index={i} />
                ))}
              </motion.div>
            ) : (
              <EmptyState
                icon={MapPinOff}
                title="No destinations match those filters"
                description="Try widening your budget range or clearing a filter to see more places."
                action={
                  <button onClick={resetFilters} className="btn-primary">
                    Reset filters
                  </button>
                }
              />
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}
