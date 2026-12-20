import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  User,
  Mail,
  MapPin,
  Bell,
  Lock,
  CreditCard,
  LogOut,
  Bookmark,
  ChevronRight,
  History,
  Wallet,
  CalendarDays
} from 'lucide-react'
import Navbar from '../components/layout/Navbar.jsx'
import Footer from '../components/layout/Footer.jsx'
import TripCard from '../components/cards/TripCard.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import LoadingSpinner from '../components/common/LoadingSpinner.jsx'
import { fetchMe, logout, isAuthenticated } from '../lib/auth.js'
import { fetchSavedTrips, fetchTrips } from '../lib/trips.js'

const tabs = ['Overview', 'Saved trips', 'Trip history', 'Settings']

const settingsGroups = [
  {
    title: 'Account',
    items: [
      { icon: User, label: 'Personal information' },
      { icon: Mail, label: 'Email preferences' },
      { icon: Lock, label: 'Password & security' }
    ]
  },
  {
    title: 'Preferences',
    items: [
      { icon: Bell, label: 'Notifications' },
      { icon: CreditCard, label: 'Payment methods' }
    ]
  }
]

export default function Profile() {
  const [tab, setTab] = useState('Overview')
  const [user, setUser] = useState(null)
  const [savedTrips, setSavedTrips] = useState([])
  const [tripHistory, setTripHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate('/login')
      return
    }
    Promise.all([
      fetchMe(),
      fetchSavedTrips().catch(() => ({ results: [] })),
      fetchTrips().catch(() => ({ results: [] }))
    ])
      .then(([userData, savedData, tripsData]) => {
        setUser(userData)
        setSavedTrips(savedData.results || savedData || [])
        setTripHistory(tripsData.results || tripsData || [])
      })
      .catch(() => {
        logout()
        navigate('/login')
      })
      .finally(() => setLoading(false))
  }, [navigate])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-sand-200">
        <Navbar />
        <div className="container-page py-16">
          <LoadingSpinner label="Loading your profile" size="lg" />
        </div>
        <Footer />
      </div>
    )
  }

  const fullName = [user.first_name, user.last_name].filter(Boolean).join(' ') || user.username

  return (
    <div className="min-h-screen bg-sand-200">
      <Navbar />

      <div className="container-page py-10">
        {/* Header card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="card-surface flex flex-col items-center gap-5 p-8 text-center sm:flex-row sm:text-left"
        >
          <div className="relative shrink-0">
            <span className="grid h-24 w-24 place-items-center rounded-full border-4 border-sand-200 bg-teal-50 text-3xl font-semibold text-teal-600 shadow-card">
              {fullName.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex-1">
            <h1 className="font-display text-2xl font-semibold text-ink-800">{fullName}</h1>
            <p className="mt-1 flex items-center justify-center gap-1.5 text-sm text-ink-400 sm:justify-start">
              <Mail size={14} /> {user.email || 'No email on file'}
            </p>
            <p className="mt-1 flex items-center justify-center gap-1.5 text-sm text-ink-400 sm:justify-start">
              <MapPin size={14} /> {user.profile?.location || 'Location not set'}
            </p>
          </div>
          <div className="flex gap-6 border-t border-ink-50 pt-4 sm:border-0 sm:pt-0">
            <Stat label="Saved trips" value={savedTrips.length} />
          </div>
        </motion.div>

        {/* Tabs */}
        <div className="mt-8 flex gap-2 border-b border-ink-100">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`relative px-4 py-3 text-sm font-semibold transition-colors ${
                tab === t ? 'text-teal-600' : 'text-ink-400 hover:text-ink-600'
              }`}
            >
              {t}
              {tab === t && (
                <motion.span
                  layoutId="profile-tab-underline"
                  className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-teal-500"
                />
              )}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {tab === 'Overview' && (
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="card-surface p-6">
                <h3 className="font-display text-base font-semibold text-ink-800">Travel style</h3>
                <p className="mt-2 text-sm text-ink-500">
                  {user.profile?.preferred_style || 'Not set yet'}
                </p>
              </div>
              <div className="card-surface p-6">
                <h3 className="font-display text-base font-semibold text-ink-800">Member since</h3>
                <p className="mt-2 text-sm text-ink-500">
                  {new Date(user.date_joined).toLocaleDateString('en-IN', {
                    month: 'long',
                    year: 'numeric'
                  })}
                </p>
              </div>
            </div>
          )}

          {tab === 'Saved trips' && (
            <>
              {savedTrips.length > 0 ? (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
                <EmptyState
                  icon={Bookmark}
                  title="No saved trips"
                  description="Plans you save from a destination page will show up here."
                />
              )}
            </>
          )}

          {tab === 'Trip history' && (
            <>
              {tripHistory.length > 0 ? (
                <div className="space-y-3">
                  {tripHistory.map((t) => (
                    <div key={t.id} className="card-surface flex flex-wrap items-center justify-between gap-4 p-5">
                      <div>
                        <p className="font-display text-base font-semibold text-ink-800">
                          {t.source_city} → {t.destination_text}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-ink-400">
                          <span className="flex items-center gap-1">
                            <CalendarDays size={13} className="text-teal-500" /> {t.days} days
                          </span>
                          <span className="flex items-center gap-1">
                            <Wallet size={13} className="text-teal-500" /> ₹{Number(t.budget).toLocaleString('en-IN')}
                          </span>
                          {t.travel_style && <span>{t.travel_style}</span>}
                        </div>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                          t.status === 'generated'
                            ? 'bg-teal-50 text-teal-600'
                            : t.status === 'failed'
                              ? 'bg-red-50 text-red-500'
                              : 'bg-gold-100 text-gold-600'
                        }`}
                      >
                        {t.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={History}
                  title="No trip requests yet"
                  description="Requests you create from the AI Planner will show up here."
                />
              )}
            </>
          )}

          {tab === 'Settings' && (
            <div className="space-y-6">
              {settingsGroups.map((group) => (
                <div key={group.title} className="card-surface p-2">
                  <p className="px-4 pt-3 text-xs font-semibold uppercase tracking-wide text-ink-400">
                    {group.title}
                  </p>
                  <div className="mt-1">
                    {group.items.map((item) => (
                      <button
                        key={item.label}
                        className="flex w-full items-center justify-between rounded-xl px-4 py-3.5 text-sm text-ink-700 transition-colors hover:bg-sand-100"
                      >
                        <span className="flex items-center gap-3">
                          <item.icon size={16} className="text-teal-500" />
                          {item.label}
                        </span>
                        <ChevronRight size={15} className="text-ink-300" />
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              <button
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-red-100 bg-red-50 px-6 py-3 text-sm font-semibold text-red-500 transition-colors hover:bg-red-100"
              >
                <LogOut size={16} />
                Log out
              </button>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div className="text-center">
      <p className="font-display text-xl font-semibold text-ink-800">{value}</p>
      <p className="text-xs text-ink-400">{label}</p>
    </div>
  )
}
