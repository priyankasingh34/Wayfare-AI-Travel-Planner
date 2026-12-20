import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Calendar, Users, Wallet, ArrowUpRight, Sparkles } from 'lucide-react'

const statusStyles = {
  Upcoming: 'bg-teal-50 text-teal-600',
  Planned: 'bg-gold-100 text-gold-600',
  Completed: 'bg-ink-50 text-ink-500'
}

export default function TripCard({ trip, index = 0, variant = 'saved' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, delay: index * 0.05 }}
      whileHover={{ y: -5 }}
      className="group card-surface overflow-hidden"
    >
      <div className="relative h-40 w-full overflow-hidden">
        <img
          src={trip.image}
          alt={trip.title}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          loading="lazy"
        />
        {variant === 'saved' ? (
          <span
            className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusStyles[trip.status]}`}
          >
            {trip.status}
          </span>
        ) : (
          <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-ink-900/70 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
            <Sparkles size={11} className="text-gold-400" />
            {trip.matchScore}% match
          </span>
        )}
      </div>

      <div className="p-4">
        <h4 className="font-display text-base font-semibold text-ink-800">{trip.title}</h4>
        <p className="mt-1 text-xs text-ink-400">{trip.destination}</p>

        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-ink-500">
          <span className="flex items-center gap-1">
            <Calendar size={13} className="text-teal-500" />
            {trip.days} days
          </span>
          {variant === 'saved' ? (
            <span className="flex items-center gap-1">
              <Users size={13} className="text-teal-500" />
              {trip.travelers} travelers
            </span>
          ) : null}
          <span className="flex items-center gap-1">
            <Wallet size={13} className="text-teal-500" />
            ₹{(trip.budget || trip.priceFrom).toLocaleString('en-IN')}
          </span>
        </div>

        <Link
          to={`/trip/${trip.id}`}
          className="mt-4 flex items-center justify-between rounded-full border border-ink-100 px-4 py-2 text-xs font-semibold text-ink-700 transition-colors hover:border-teal-400 hover:bg-teal-50 hover:text-teal-600"
        >
          View itinerary
          <ArrowUpRight size={14} />
        </Link>
      </div>
    </motion.div>
  )
}
