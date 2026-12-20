import { Sun, Cloud, CloudRain, Droplets } from 'lucide-react'

const iconMap = {
  sunny: Sun,
  cloudy: Cloud,
  rain: CloudRain
}

export default function WeatherCard({ weather }) {
  return (
    <div className="card-surface overflow-hidden">
      <div className="bg-gradient-to-br from-teal-500 to-ink-700 p-5 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-white/70">
              Trip Destination
            </p>
            <h3 className="font-display text-lg font-semibold">{weather.city}</h3>
          </div>
          <Sun size={34} className="text-gold-300" />
        </div>
        <div className="mt-4 flex items-end gap-2">
          <span className="font-display text-5xl font-semibold leading-none">{weather.temp}°</span>
          <span className="mb-1 text-sm text-white/80">{weather.condition}</span>
        </div>
        <div className="mt-3 flex items-center gap-4 text-xs text-white/75">
          <span>H: {weather.high}°</span>
          <span>L: {weather.low}°</span>
          <span className="flex items-center gap-1">
            <Droplets size={12} /> {weather.humidity}%
          </span>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-1 p-4">
        {weather.forecast.map((f) => {
          const Icon = iconMap[f.condition] || Sun
          return (
            <div key={f.day} className="flex flex-col items-center gap-1.5 text-center">
              <span className="text-[11px] font-medium text-ink-400">{f.day}</span>
              <Icon size={16} className="text-teal-500" />
              <span className="text-xs font-semibold text-ink-700">{f.temp}°</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
