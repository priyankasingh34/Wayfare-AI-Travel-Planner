import { motion } from 'framer-motion'
import { Star, MapPin, Wifi, Waves, Coffee, Car, Sparkles, Check } from 'lucide-react'

const amenityIcons = {
  'Free Wi-Fi': Wifi,
  'Lake View': Waves,
  Pool: Waves,
  Breakfast: Coffee,
  Beachfront: Waves,
  Bar: Coffee,
  'Mountain View': MapPin,
  Bonfire: Sparkles,
  Parking: Car,
  'Private Deck': Waves,
  'All Meals': Coffee,
  AC: Sparkles,
  'Cruise Included': Waves,
  'Heritage Property': MapPin,
  'Rooftop Dining': Coffee,
  Spa: Sparkles,
  'River View': Waves,
  'Yoga Deck': Sparkles,
  'Vegetarian Cafe': Coffee
}

export default function HotelCard({ hotel, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay: index * 0.06 }}
      whileHover={{ y: -6 }}
      className="group card-surface flex flex-col overflow-hidden sm:flex-row"
    >
      <div className="relative h-52 w-full shrink-0 overflow-hidden sm:h-auto sm:w-72">
        <img
          src={hotel.image}
          alt={hotel.name}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          loading="lazy"
        />
        <span className="absolute left-4 top-4 rounded-full bg-gold-400 px-3 py-1 text-xs font-semibold text-ink-900">
          {hotel.tag}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-semibold text-ink-800">{hotel.name}</h3>
              <p className="mt-1 flex items-center gap-1 text-sm text-ink-400">
                <MapPin size={13} className="text-teal-500" />
                {hotel.city}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1 rounded-lg bg-teal-500 px-2.5 py-1 text-sm font-semibold text-white">
              <Star size={13} className="fill-white" />
              {hotel.rating}
            </div>
          </div>

          {hotel.reviews != null && (
            <p className="mt-1 text-xs text-ink-400">{hotel.reviews.toLocaleString('en-IN')} reviews</p>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            {hotel.amenities.map((a) => {
              const Icon = amenityIcons[a] || Check
              return (
                <span
                  key={a}
                  className="flex items-center gap-1.5 rounded-full bg-sand-200 px-3 py-1.5 text-xs font-medium text-ink-500"
                >
                  <Icon size={12} className="text-teal-500" />
                  {a}
                </span>
              )
            })}
          </div>
        </div>

        <div className="mt-5 flex items-end justify-between border-t border-ink-50 pt-4">
          <div>
            <p className="font-display text-2xl font-semibold text-ink-800">
              ₹{hotel.price.toLocaleString('en-IN')}
              <span className="ml-1 text-sm font-normal text-ink-400">/ night</span>
            </p>
          </div>
          <button className="btn-primary">Book Now</button>
        </div>
      </div>
    </motion.div>
  )
}
