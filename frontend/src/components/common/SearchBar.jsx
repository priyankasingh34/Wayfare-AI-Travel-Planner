import { useState } from 'react'
import { Search, MapPin, Calendar, Wallet } from 'lucide-react'

export default function SearchBar({ onSearch, compact = false }) {
  const [destination, setDestination] = useState('')
  const [dates, setDates] = useState('')
  const [budget, setBudget] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    onSearch?.({ destination, dates, budget })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`flex w-full flex-col gap-2 rounded-2xl bg-white p-2.5 shadow-lift sm:flex-row sm:items-center ${
        compact ? 'sm:p-2' : ''
      }`}
    >
      <div className="flex flex-1 items-center gap-3 rounded-xl px-3 py-2.5 sm:border-r sm:border-ink-50">
        <MapPin size={18} className="shrink-0 text-teal-500" />
        <input
          type="text"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          placeholder="Where do you want to go?"
          className="w-full bg-transparent text-sm text-ink-800 placeholder:text-ink-300 focus:outline-none"
        />
      </div>
      <div className="flex flex-1 items-center gap-3 rounded-xl px-3 py-2.5 sm:border-r sm:border-ink-50">
        <Calendar size={18} className="shrink-0 text-teal-500" />
        <input
          type="text"
          value={dates}
          onChange={(e) => setDates(e.target.value)}
          placeholder="When are you travelling?"
          className="w-full bg-transparent text-sm text-ink-800 placeholder:text-ink-300 focus:outline-none"
        />
      </div>
      <div className="flex flex-1 items-center gap-3 rounded-xl px-3 py-2.5">
        <Wallet size={18} className="shrink-0 text-teal-500" />
        <input
          type="text"
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
          placeholder="Budget (₹)"
          className="w-full bg-transparent text-sm text-ink-800 placeholder:text-ink-300 focus:outline-none"
        />
      </div>
      <button type="submit" className="btn-primary w-full sm:w-auto">
        <Search size={16} />
        Search
      </button>
    </form>
  )
}
