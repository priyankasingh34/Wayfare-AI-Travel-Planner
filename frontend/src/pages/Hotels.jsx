import { useState, useEffect, useCallback } from 'react'
import { BedDouble, ArrowUpDown } from 'lucide-react'
import Navbar from '../components/layout/Navbar.jsx'
import Footer from '../components/layout/Footer.jsx'
import HotelCard from '../components/cards/HotelCard.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import LoadingSpinner from '../components/common/LoadingSpinner.jsx'
import { fetchHotels, fetchHotelFilterOptions } from '../lib/hotels.js'
import { mapHotelForCard } from '../lib/adapters.js'

const sortOptions = [
  { label: 'Top rated', value: '-rating' },
  { label: 'Price: Low to High', value: 'price' },
  { label: 'Price: High to Low', value: '-price' }
]

export default function Hotels() {
  const [sort, setSort] = useState('-rating')
  const [cityFilter, setCityFilter] = useState('All Cities')
  const [cities, setCities] = useState(['All Cities'])
  const [hotels, setHotels] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchHotelFilterOptions()
      .then((data) =>
        setCities([
          'All Cities',
          ...data.cities.map((c) => c.replace(/\b\w/g, (ch) => ch.toUpperCase()))
        ])
      )
      .catch(() => {})
  }, [])

  const loadHotels = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = { ordering: sort, page_size: 24 }
      if (cityFilter !== 'All Cities') params.city = cityFilter.toLowerCase()
      const data = await fetchHotels(params)
      setHotels((data.results || []).map(mapHotelForCard))
    } catch (err) {
      setError('Could not load hotels from the server. Is the Django backend running?')
    } finally {
      setLoading(false)
    }
  }, [sort, cityFilter])

  useEffect(() => {
    loadHotels()
  }, [loadHotels])

  return (
    <div className="min-h-screen bg-sand-200">
      <Navbar />

      <div className="border-b border-ink-100 bg-white py-10">
        <div className="container-page">
          <p className="label-eyebrow flex items-center gap-2">
            <BedDouble size={14} />
            Stays
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink-800 sm:text-4xl">
            Handpicked hotels for every trip
          </h1>
          <p className="mt-2 max-w-xl text-sm text-ink-500">
            Real listings pulled live from the hotel dataset — from heritage havelis to
            beachfront resorts.
          </p>
        </div>
      </div>

      <div className="container-page py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {cities.slice(0, 14).map((c) => (
              <button
                key={c}
                onClick={() => setCityFilter(c)}
                className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                  cityFilter === c
                    ? 'border-teal-500 bg-teal-50 text-teal-600'
                    : 'border-ink-100 bg-white text-ink-500 hover:border-teal-200'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 rounded-full border border-ink-100 bg-white px-4 py-2">
            <ArrowUpDown size={14} className="text-teal-500" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="bg-transparent text-xs font-semibold text-ink-600 focus:outline-none"
            >
              {sortOptions.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-8">
          {loading ? (
            <LoadingSpinner label="Fetching hotels" size="lg" />
          ) : error ? (
            <EmptyState icon={BedDouble} title="Something went wrong" description={error} />
          ) : hotels.length > 0 ? (
            <div className="grid gap-6">
              {hotels.map((h, i) => (
                <HotelCard hotel={h} key={h.id} index={i} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={BedDouble}
              title="No hotels in this city yet"
              description="Try a different city filter to see available stays."
            />
          )}
        </div>
      </div>

      <Footer />
    </div>
  )
}
