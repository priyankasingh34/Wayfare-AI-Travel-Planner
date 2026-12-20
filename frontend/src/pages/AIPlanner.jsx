import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  MapPin,
  Wallet,
  CalendarDays,
  Compass as CompassIcon,
  Heart,
  Users,
  Sun,
  Sunrise,
  Moon,
  Sparkles,
  ArrowRight,
  RotateCcw,
  RefreshCw,
  Info,
  AlertCircle,
  XCircle,
  MapPinned,
  Hotel,
  UtensilsCrossed,
  Bus,
  Lightbulb
} from 'lucide-react'
import Navbar from '../components/layout/Navbar.jsx'
import Footer from '../components/layout/Footer.jsx'
import LoadingSpinner from '../components/common/LoadingSpinner.jsx'
import { createTrip, regenerateTrip } from '../lib/trips.js'
import { isAuthenticated } from '../lib/auth.js'

const travelStyles = ['Romantic', 'Adventure', 'Relaxation', 'Family', 'Backpacking', 'Luxury']
const interestOptions = [
  'Heritage',
  'Nature',
  'Food',
  'Nightlife',
  'Shopping',
  'Wellness',
  'Photography',
  'Trekking'
]
const companionOptions = ['Solo', 'Partner', 'Family', 'Friends']
const seasonOptions = ['Winter', 'Summer', 'Monsoon', 'Any']

export default function AIPlanner() {
  const [form, setForm] = useState({
    source: '',
    destination: '',
    budget: 40000,
    days: 5,
    style: 'Romantic',
    interests: ['Heritage', 'Food'],
    companions: 'Partner',
    season: 'Winter'
  })
  const [status, setStatus] = useState('idle') // idle | loading | result
  const [trip, setTrip] = useState(null)
  const [notice, setNotice] = useState('')
  const [retrying, setRetrying] = useState(false)

  const toggleInterest = (interest) => {
    setForm((f) => ({
      ...f,
      interests: f.interests.includes(interest)
        ? f.interests.filter((i) => i !== interest)
        : [...f.interests, interest]
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setStatus('loading')
    setNotice('')

    const payload = {
      source_city: form.source,
      destination_text: form.destination,
      budget: Number(form.budget),
      days: Number(form.days),
      travel_style: form.style,
      interests: form.interests.join(', '),
      companions: form.companions,
      season: form.season
    }

    try {
      if (isAuthenticated()) {
        // This single call both saves the trip request AND triggers Gemini
        // generation server-side - the response already includes status
        // ('generated' | 'failed') and itinerary_json.
        const saved = await createTrip(payload)
        setTrip(saved)
        if (saved.status === 'failed') {
          setNotice(saved.itinerary_json?.error || 'The AI could not generate an itinerary for this request.')
        }
      } else {
        setTrip({ ...payload, id: null, status: 'unauthenticated' })
        setNotice('Log in to generate a real AI itinerary and save it to your history.')
      }
    } catch (err) {
      setTrip({ ...payload, id: null, status: 'failed' })
      setNotice(
        err.response?.data?.detail || 'Something went wrong saving this trip. Please try again.'
      )
    } finally {
      setStatus('result')
    }
  }

  const handleRetry = async () => {
    if (!trip?.id) return
    setRetrying(true)
    setNotice('')
    try {
      const updated = await regenerateTrip(trip.id)
      setTrip(updated)
      if (updated.status === 'failed') {
        setNotice(updated.itinerary_json?.error || 'The AI could not generate an itinerary for this request.')
      }
    } catch (err) {
      setNotice('Could not reach the AI service. Please try again in a moment.')
    } finally {
      setRetrying(false)
    }
  }

  const reset = () => {
    setStatus('idle')
    setTrip(null)
    setNotice('')
  }

  const itinerary = trip?.status === 'generated' ? trip.itinerary_json : null

  return (
    <div className="min-h-screen bg-sand-200">
      <Navbar />

      <div className="container-page py-10 sm:py-14">
        <div className="mx-auto max-w-2xl text-center">
          <p className="label-eyebrow justify-center flex items-center gap-2">
            <Sparkles size={14} />
            AI Trip Planner
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold text-ink-800 sm:text-4xl">
            Tell us your trip. Gemini plans the rest.
          </h1>
          <p className="mt-3 text-sm text-ink-500 sm:text-base">
            Fill in your preferences below and Google Gemini will generate a personalized,
            day-by-day itinerary — attractions, food, hotels, transport, and budget included.
          </p>
        </div>

        <AnimatePresence mode="wait">
          {status !== 'result' && (
            <motion.form
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              onSubmit={handleSubmit}
              className="card-surface mx-auto mt-10 max-w-3xl p-6 sm:p-10"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Source city" icon={MapPin}>
                  <input
                    required
                    value={form.source}
                    onChange={(e) => setForm({ ...form, source: e.target.value })}
                    placeholder="e.g. Bengaluru"
                    className="input-field"
                  />
                </Field>
                <Field label="Destination" icon={CompassIcon}>
                  <input
                    required
                    value={form.destination}
                    onChange={(e) => setForm({ ...form, destination: e.target.value })}
                    placeholder="e.g. Udaipur, Rajasthan"
                    className="input-field"
                  />
                </Field>

                <Field label={`Budget — ₹${Number(form.budget).toLocaleString('en-IN')}`} icon={Wallet}>
                  <input
                    type="range"
                    min="5000"
                    max="150000"
                    step="1000"
                    value={form.budget}
                    onChange={(e) => setForm({ ...form, budget: e.target.value })}
                    className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-ink-100 accent-teal-500"
                  />
                </Field>

                <Field label={`Number of days — ${form.days}`} icon={CalendarDays}>
                  <input
                    type="range"
                    min="1"
                    max="21"
                    value={form.days}
                    onChange={(e) => setForm({ ...form, days: e.target.value })}
                    className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-ink-100 accent-teal-500"
                  />
                </Field>

                <Field label="Travel style" icon={Heart}>
                  <div className="flex flex-wrap gap-2">
                    {travelStyles.map((s) => (
                      <Chip
                        key={s}
                        active={form.style === s}
                        onClick={() => setForm({ ...form, style: s })}
                      >
                        {s}
                      </Chip>
                    ))}
                  </div>
                </Field>

                <Field label="Companions" icon={Users}>
                  <div className="flex flex-wrap gap-2">
                    {companionOptions.map((c) => (
                      <Chip
                        key={c}
                        active={form.companions === c}
                        onClick={() => setForm({ ...form, companions: c })}
                      >
                        {c}
                      </Chip>
                    ))}
                  </div>
                </Field>

                <Field label="Preferred season" icon={Sun} className="sm:col-span-2">
                  <div className="flex flex-wrap gap-2">
                    {seasonOptions.map((s) => (
                      <Chip
                        key={s}
                        active={form.season === s}
                        onClick={() => setForm({ ...form, season: s })}
                      >
                        {s}
                      </Chip>
                    ))}
                  </div>
                </Field>

                <Field label="Interests" icon={Sparkles} className="sm:col-span-2">
                  <div className="flex flex-wrap gap-2">
                    {interestOptions.map((i) => (
                      <Chip key={i} active={form.interests.includes(i)} onClick={() => toggleInterest(i)}>
                        {i}
                      </Chip>
                    ))}
                  </div>
                </Field>
              </div>

              {!isAuthenticated() && (
                <div className="mt-6 flex items-center gap-2 rounded-xl bg-teal-50 px-4 py-3 text-sm text-teal-700">
                  <Info size={16} className="shrink-0" />
                  You're not logged in — you'll see a request preview, but Gemini itinerary
                  generation requires an account.
                </div>
              )}

              <button type="submit" className="btn-gold mt-8 w-full text-base" disabled={status === 'loading'}>
                {status === 'loading' ? 'Generating your itinerary…' : 'Generate Trip'}
                {status !== 'loading' && <ArrowRight size={17} />}
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        {status === 'loading' && (
          <div className="mx-auto mt-6 max-w-3xl">
            <LoadingSpinner label="Asking Gemini to plan your trip" size="lg" />
          </div>
        )}

        {status === 'result' && trip && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mx-auto mt-10 max-w-4xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl2 bg-teal-500 px-6 py-5 text-white">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-white/70">
                  {itinerary ? 'AI itinerary ready' : trip.status === 'failed' ? 'Generation failed' : 'Trip request preview'}
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold">
                  {trip.source_city} → {trip.destination_text}
                </h2>
                <p className="mt-1 text-sm text-white/80">
                  {trip.days} days · {trip.travel_style} · ₹{Number(trip.budget).toLocaleString('en-IN')} budget
                </p>
              </div>
              <button
                onClick={reset}
                className="flex items-center gap-2 rounded-full bg-white/15 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/25"
              >
                <RotateCcw size={15} /> Plan another
              </button>
            </div>

            {notice && (
              <div className="mt-4 flex items-start gap-2 rounded-xl bg-gold-50 px-4 py-3 text-sm text-gold-700">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>{notice}</span>
              </div>
            )}

            {/* Failed generation - friendly error + retry */}
            {trip.status === 'failed' && (
              <div className="card-surface mt-6 flex flex-col items-center gap-4 p-10 text-center">
                <span className="grid h-14 w-14 place-items-center rounded-full bg-red-50 text-red-500">
                  <XCircle size={26} />
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold text-ink-800">
                    Unable to generate your itinerary
                  </h3>
                  <p className="mt-2 max-w-md text-sm text-ink-500">
                    {trip.itinerary_json?.error ||
                      'The AI service could not complete this request. Please try again.'}
                  </p>
                </div>
                {trip.id && (
                  <button
                    onClick={handleRetry}
                    disabled={retrying}
                    className="btn-primary"
                  >
                    <RefreshCw size={15} className={retrying ? 'animate-spin' : ''} />
                    {retrying ? 'Retrying…' : 'Try again'}
                  </button>
                )}
              </div>
            )}

            {/* Not authenticated - preview only, no AI content */}
            {trip.status === 'unauthenticated' && (
              <div className="card-surface mt-6 p-6 sm:p-8">
                <h3 className="font-display text-lg font-semibold text-ink-800">Request summary</h3>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <SummaryRow label="Companions" value={trip.companions} />
                  <SummaryRow label="Preferred season" value={trip.season} />
                  <SummaryRow label="Interests" value={trip.interests} />
                  <SummaryRow label="Status" value="Not generated (log in required)" />
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a href="/login" className="btn-primary">
                    Log in to generate
                  </a>
                  <a href="/destinations" className="btn-secondary">
                    Browse destinations
                  </a>
                </div>
              </div>
            )}

            {/* Success - full Gemini-generated itinerary */}
            {itinerary && (
              <div className="mt-6 space-y-6">
                {/* Overview */}
                <div className="card-surface p-6 sm:p-8">
                  <h3 className="font-display text-lg font-semibold text-ink-800">Trip overview</h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink-600">{itinerary.trip_overview}</p>
                </div>

                {/* Day-by-day */}
                <div className="card-surface p-6 sm:p-8">
                  <h3 className="font-display text-lg font-semibold text-ink-800">Day-by-day itinerary</h3>
                  <div className="relative mt-6 space-y-8 border-l-2 border-dashed border-teal-200 pl-6">
                    {(itinerary.itinerary || []).map((d, i) => (
                      <motion.div
                        key={d.day ?? i}
                        initial={{ opacity: 0, x: -12 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, margin: '-40px' }}
                        transition={{ duration: 0.4, delay: i * 0.06 }}
                        className="relative"
                      >
                        <span className="absolute -left-[31px] grid h-6 w-6 place-items-center rounded-full bg-teal-500 text-[11px] font-bold text-white ring-4 ring-sand-200">
                          {d.day ?? i + 1}
                        </span>
                        <p className="font-display text-base font-semibold text-ink-800">{d.title}</p>
                        <div className="mt-3 space-y-2.5">
                          <DayPart icon={Sunrise} label="Morning" text={d.morning} />
                          <DayPart icon={Sun} label="Afternoon" text={d.afternoon} />
                          <DayPart icon={Moon} label="Evening" text={d.evening} />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                  {/* Attractions */}
                  <div className="card-surface p-6 sm:p-8">
                    <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-ink-800">
                      <MapPinned size={18} className="text-teal-500" />
                      Recommended attractions
                    </h3>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {(itinerary.recommended_attractions || []).map((a, i) => (
                        <span
                          key={i}
                          className="rounded-full bg-teal-50 px-3 py-1.5 text-xs font-medium text-teal-600"
                        >
                          {a}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Hotel suggestions */}
                  <div className="card-surface p-6 sm:p-8">
                    <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-ink-800">
                      <Hotel size={18} className="text-teal-500" />
                      Hotel suggestions
                    </h3>
                    <div className="mt-4 space-y-3">
                      {(itinerary.hotel_suggestions || []).map((h, i) => (
                        <div key={i} className="rounded-xl bg-sand-100 p-3.5">
                          <div className="flex items-center justify-between gap-3">
                            <p className="text-sm font-semibold text-ink-800">{h.name}</p>
                            <p className="shrink-0 text-xs font-semibold text-teal-600">{h.price_range}</p>
                          </div>
                          {h.notes && <p className="mt-1 text-xs text-ink-500">{h.notes}</p>}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Food */}
                  <div className="card-surface p-6 sm:p-8">
                    <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-ink-800">
                      <UtensilsCrossed size={18} className="text-teal-500" />
                      Food recommendations
                    </h3>
                    <ul className="mt-4 space-y-2">
                      {(itinerary.food_recommendations || []).map((f, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-ink-700">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-400" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Local transport */}
                  <div className="card-surface p-6 sm:p-8">
                    <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-ink-800">
                      <Bus size={18} className="text-teal-500" />
                      Local transport
                    </h3>
                    <ul className="mt-4 space-y-2">
                      {(itinerary.local_transport || []).map((t, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-ink-700">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-400" />
                          {t}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Budget + tips */}
                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="card-surface p-6 sm:p-8">
                    <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-ink-800">
                      <Wallet size={18} className="text-teal-500" />
                      Estimated daily budget
                    </h3>
                    <p className="mt-3 font-display text-2xl font-semibold text-ink-800">
                      {itinerary.estimated_daily_budget}
                    </p>
                  </div>

                  <div className="rounded-xl2 border border-dashed border-gold-200 bg-gold-50 p-6 sm:p-8">
                    <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-ink-800">
                      <Lightbulb size={18} className="text-gold-500" />
                      Travel tips
                    </h3>
                    <ul className="mt-4 space-y-2">
                      {(itinerary.travel_tips || []).map((tip, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-ink-700">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-400" />
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <a href="/destinations" className="btn-secondary">
                    Browse destinations
                  </a>
                  <a href="/hotels" className="btn-secondary">
                    Browse hotels
                  </a>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </div>

      <Footer />
    </div>
  )
}

function Field({ label, icon: Icon, children, className = '' }) {
  return (
    <div className={className}>
      <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-ink-500">
        <Icon size={13} className="text-teal-500" />
        {label}
      </label>
      {children}
    </div>
  )
}

function Chip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
        active
          ? 'border-teal-500 bg-teal-500 text-white'
          : 'border-ink-100 text-ink-500 hover:border-teal-300'
      }`}
    >
      {children}
    </button>
  )
}

function SummaryRow({ label, value }) {
  return (
    <div className="rounded-xl bg-sand-100 px-4 py-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">{label}</p>
      <p className="mt-1 text-sm text-ink-700">{value || '—'}</p>
    </div>
  )
}

function DayPart({ icon: Icon, label, text }) {
  if (!text) return null
  return (
    <div className="flex items-start gap-3 rounded-xl bg-sand-100 px-3.5 py-2.5">
      <Icon size={15} className="mt-0.5 shrink-0 text-teal-500" />
      <div>
        <p className="text-xs font-semibold text-ink-400">{label}</p>
        <p className="text-sm text-ink-700">{text}</p>
      </div>
    </div>
  )
}
