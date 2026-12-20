import { Link } from 'react-router-dom'
import { Compass, ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-sand-200 px-6 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-teal-50 text-teal-500">
        <Compass size={30} />
      </span>
      <h1 className="mt-6 font-display text-4xl font-semibold text-ink-800">Off the map</h1>
      <p className="mt-3 max-w-sm text-sm text-ink-500">
        This page doesn't exist on the itinerary. Let's get you back to familiar ground.
      </p>
      <Link to="/" className="btn-primary mt-8">
        <ArrowLeft size={16} />
        Back to home
      </Link>
    </div>
  )
}
