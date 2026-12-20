import { SlidersHorizontal, X } from 'lucide-react'

export default function FilterSidebar({
  states = [],
  activities = [],
  seasons = [],
  filters,
  onChange,
  onReset,
  className = ''
}) {
  const toggleActivity = (activity) => {
    const current = filters.activities || []
    const next = current.includes(activity)
      ? current.filter((a) => a !== activity)
      : [...current, activity]
    onChange({ ...filters, activities: next })
  }

  return (
    <aside className={`card-surface p-5 ${className}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={17} className="text-teal-500" />
          <h3 className="font-display text-base font-semibold text-ink-800">Filters</h3>
        </div>
        <button
          onClick={onReset}
          className="flex items-center gap-1 text-xs font-semibold text-ink-400 hover:text-teal-500"
        >
          <X size={13} /> Reset
        </button>
      </div>

      <div className="mt-5">
        <label className="text-xs font-semibold uppercase tracking-wide text-ink-400">
          State
        </label>
        <select
          value={filters.state}
          onChange={(e) => onChange({ ...filters, state: e.target.value })}
          className="input-field mt-2"
        >
          {states.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-ink-400">
          <span>Budget (per person)</span>
          <span className="text-teal-600">₹{Number(filters.budget).toLocaleString('en-IN')}</span>
        </div>
        <input
          type="range"
          min="5000"
          max="60000"
          step="1000"
          value={filters.budget}
          onChange={(e) => onChange({ ...filters, budget: Number(e.target.value) })}
          className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-ink-100 accent-teal-500"
        />
        <div className="mt-1 flex justify-between text-[11px] text-ink-300">
          <span>₹5,000</span>
          <span>₹60,000+</span>
        </div>
      </div>

      <div className="mt-5">
        <label className="text-xs font-semibold uppercase tracking-wide text-ink-400">
          Activities
        </label>
        <div className="mt-3 flex flex-wrap gap-2">
          {activities.map((a) => {
            const active = (filters.activities || []).includes(a)
            return (
              <button
                key={a}
                onClick={() => toggleActivity(a)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-teal-500 bg-teal-50 text-teal-600'
                    : 'border-ink-100 text-ink-500 hover:border-teal-200'
                }`}
              >
                {a}
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-5">
        <label className="text-xs font-semibold uppercase tracking-wide text-ink-400">
          Best Season
        </label>
        <select
          value={filters.season}
          onChange={(e) => onChange({ ...filters, season: e.target.value })}
          className="input-field mt-2"
        >
          {seasons.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
    </aside>
  )
}
