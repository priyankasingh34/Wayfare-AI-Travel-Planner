import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  Sparkles,
  MapPinned,
  Wallet,
  CalendarClock,
  Star,
  ArrowRight,
  PlaneTakeoff
} from 'lucide-react'
import Navbar from '../components/layout/Navbar.jsx'
import Footer from '../components/layout/Footer.jsx'
import SearchBar from '../components/common/SearchBar.jsx'
import DestinationCard from '../components/cards/DestinationCard.jsx'
import LoadingSpinner from '../components/common/LoadingSpinner.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import { fetchDestinations } from '../lib/destinations.js'
import { mapDestinationForCard } from '../lib/adapters.js'
import { testimonials } from '../data/misc.js'
import { useNavigate } from 'react-router-dom'

const features = [
  {
    icon: Sparkles,
    title: 'AI-crafted itineraries',
    description:
      'Tell us your budget, days, and vibe — get a full day-by-day plan built in seconds, not hours of tab-switching.'
  },
  {
    icon: Wallet,
    title: 'Budget you can trust',
    description:
      'Every plan comes with a transparent cost breakdown for stays, food, transport, and activities upfront.'
  },
  {
    icon: MapPinned,
    title: 'Hidden gems included',
    description:
      'Beyond the landmarks — local viewpoints, family-run cafés, and timing tips that guidebooks skip.'
  },
  {
    icon: CalendarClock,
    title: 'Built around your dates',
    description:
      'Weather-aware suggestions matched to your travel season, so the plan actually fits when you go.'
  }
]

const stats = [
  { value: '48K+', label: 'Itineraries generated' },
  { value: '4.8/5', label: 'Average trip rating' },
  { value: '120+', label: 'Destinations mapped' }
]

export default function Landing() {
  const navigate = useNavigate()
  const [popular, setPopular] = useState([])
  const [popularLoading, setPopularLoading] = useState(true)
  const [popularError, setPopularError] = useState('')

  useEffect(() => {
    setPopularLoading(true)
    setPopularError('')
    fetchDestinations({ ordering: '-popularity_score', page_size: 4 })
      .then((data) => setPopular((data.results || []).map(mapDestinationForCard)))
      .catch(() => setPopularError('Unable to fetch destinations.'))
      .finally(() => setPopularLoading(false))
  }, [])

  return (
    <div className="min-h-screen bg-sand-200">
      <Navbar variant="transparent" />

      {/* HERO */}
      <section className="relative -mt-[76px] flex min-h-[92vh] items-center overflow-hidden pt-[76px]">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=1920&auto=format&fit=crop"
            alt="Mountain lake at golden hour"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-ink-900/70 via-ink-900/40 to-ink-900/85" />
        </div>

        {/* signature journey path */}
        <svg
          className="pointer-events-none absolute inset-x-0 bottom-0 h-40 w-full opacity-40"
          viewBox="0 0 1200 160"
          preserveAspectRatio="none"
        >
          <path
            d="M0,120 C200,40 400,180 600,90 C800,10 1000,140 1200,60"
            fill="none"
            stroke="white"
            strokeWidth="2"
            strokeDasharray="2 14"
            strokeLinecap="round"
          />
        </svg>

        <div className="container-page relative z-10 py-20">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="label-eyebrow flex items-center gap-2 text-gold-300"
          >
            <PlaneTakeoff size={14} />
            AI travel planning, reimagined
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="mt-5 max-w-3xl font-display text-4xl font-semibold leading-[1.08] text-white sm:text-5xl lg:text-6xl"
          >
            Your next trip, planned <span className="italic text-gold-300">before</span> your coffee
            gets cold.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-6 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg"
          >
            Give Wayfare a city, a budget, and a mood. Get a complete itinerary — hotels, hidden
            gems, and day-by-day plans — mapped out and ready to book.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <Link to="/planner" className="btn-gold text-base">
              Plan My Trip
              <ArrowRight size={17} />
            </Link>
            <Link
              to="/destinations"
              className="rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              Browse destinations
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.45 }}
            className="mt-12 max-w-3xl"
          >
            <SearchBar onSearch={() => navigate('/destinations')} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="mt-12 flex flex-wrap gap-x-10 gap-y-4"
          >
            {stats.map((s) => (
              <div key={s.label}>
                <p className="font-display text-2xl font-semibold text-white">{s.value}</p>
                <p className="text-xs text-white/70">{s.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="container-page py-20 sm:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <p className="label-eyebrow">Why Wayfare</p>
          <h2 className="mt-3 font-display text-3xl font-semibold text-ink-800 sm:text-4xl">
            Everything a good travel agent does, done in seconds
          </h2>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="card-surface p-6 transition-transform hover:-translate-y-1.5"
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-teal-50 text-teal-500">
                <f.icon size={20} />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold text-ink-800">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-500">{f.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* POPULAR DESTINATIONS */}
      <section className="bg-white py-20 sm:py-28">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="label-eyebrow">Trending now</p>
              <h2 className="mt-3 font-display text-3xl font-semibold text-ink-800 sm:text-4xl">
                Popular destinations
              </h2>
            </div>
            <Link
              to="/destinations"
              className="flex items-center gap-1.5 text-sm font-semibold text-teal-600 hover:text-teal-700"
            >
              View all destinations <ArrowRight size={15} />
            </Link>
          </div>

          {popularLoading ? (
            <div className="mt-10">
              <LoadingSpinner label="Loading destinations" />
            </div>
          ) : popularError ? (
            <div className="mt-10">
              <EmptyState icon={MapPinned} title="Something went wrong" description={popularError} />
            </div>
          ) : (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {popular.map((d, i) => (
                <DestinationCard destination={d} key={d.id} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="container-page py-20 sm:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <p className="label-eyebrow">Loved by travelers</p>
          <h2 className="mt-3 font-display text-3xl font-semibold text-ink-800 sm:text-4xl">
            Real trips, planned in minutes
          </h2>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="card-surface flex flex-col p-6"
            >
              <div className="flex gap-0.5 text-gold-400">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    size={14}
                    className={idx < Math.round(t.rating) ? 'fill-gold-400' : 'fill-none text-ink-100'}
                  />
                ))}
              </div>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-ink-600">"{t.quote}"</p>
              <div className="mt-5 flex items-center gap-3 border-t border-ink-50 pt-4">
                <img src={t.avatar} alt={t.name} className="h-9 w-9 rounded-full object-cover" />
                <div>
                  <p className="text-sm font-semibold text-ink-800">{t.name}</p>
                  <p className="text-xs text-ink-400">{t.location}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container-page pb-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-xl3 bg-ink-800 px-8 py-16 text-center sm:px-16"
        >
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-teal-500/20 blur-3xl" />
          <div className="absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-gold-400/10 blur-3xl" />
          <p className="label-eyebrow relative text-gold-300">Ready when you are</p>
          <h2 className="relative mt-3 font-display text-3xl font-semibold text-white sm:text-4xl">
            Tell us where. We'll handle the rest.
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-sm text-white/70 sm:text-base">
            A full itinerary — days, stays, budget, and hidden gems — generated around your plans.
          </p>
          <Link to="/planner" className="btn-gold relative mt-8 inline-flex text-base">
            Plan My Trip
            <ArrowRight size={17} />
          </Link>
        </motion.div>
      </section>

      <Footer />
    </div>
  )
}
