import { motion } from 'framer-motion'
import { MapPin, TrendingUp, Sun, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function DestinationCard({ destination, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay: index * 0.06 }}
      whileHover={{ y: -6 }}
      className="group card-surface overflow-hidden"
    >
      <div className="relative h-52 w-full overflow-hidden">
        <img
          src={destination.image}
          alt={destination.name}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-900/60 via-transparent to-transparent" />
        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-ink-700 backdrop-blur">
          {destination.state}
        </span>
        <span className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-ink-900/60 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
          <TrendingUp size={12} className="text-gold-400" />
          {destination.popularity}
        </span>
        <div className="absolute bottom-3 left-4 text-white">
          <p className="font-display text-xl font-semibold leading-none">{destination.name}</p>
          <p className="mt-1 text-xs text-white/80">{destination.tagline}</p>
        </div>
      </div>

      <div className="p-5">
        <p className="line-clamp-2 text-sm leading-relaxed text-ink-500">
          {destination.description}
        </p>

        <div className="mt-4 flex items-center justify-between text-xs text-ink-400">
          <span className="flex items-center gap-1.5">
            <Sun size={14} className="text-gold-500" />
            Best: {destination.bestSeason}
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin size={14} className="text-teal-500" />
            {destination.priceFrom ? `From ₹${destination.priceFrom.toLocaleString('en-IN')}` : 'Budget varies'}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {destination.activities.slice(0, 3).map((a) => (
            <span
              key={a}
              className="rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-medium text-teal-600"
            >
              {a}
            </span>
          ))}
        </div>

        <Link
          to={`/trip/${destination.id}`}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-full border border-ink-100 py-2.5 text-sm font-semibold text-ink-700 transition-colors hover:border-teal-400 hover:bg-teal-50 hover:text-teal-600"
        >
          Explore
          <ArrowUpRight size={15} />
        </Link>
      </div>
    </motion.div>
  )
}
