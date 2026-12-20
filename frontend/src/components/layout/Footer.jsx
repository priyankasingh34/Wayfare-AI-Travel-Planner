import { Link } from 'react-router-dom'
import { Compass, Instagram, Twitter, Facebook, Mail } from 'lucide-react'

const columns = [
  {
    title: 'Explore',
    links: [
      { label: 'Destinations', to: '/destinations' },
      { label: 'Hotels', to: '/hotels' },
      { label: 'AI Planner', to: '/planner' },
      { label: 'Dashboard', to: '/dashboard' }
    ]
  },
  {
    title: 'Company',
    links: [
      { label: 'About Wayfare', to: '/' },
      { label: 'Careers', to: '/' },
      { label: 'Press', to: '/' },
      { label: 'Partners', to: '/' }
    ]
  },
  {
    title: 'Support',
    links: [
      { label: 'Help centre', to: '/' },
      { label: 'Trip cancellations', to: '/' },
      { label: 'Safety', to: '/' },
      { label: 'Contact us', to: '/' }
    ]
  }
]

export default function Footer() {
  return (
    <footer className="border-t border-ink-100 bg-ink-800 text-sand-100">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-teal-500">
              <Compass size={18} className="text-white" strokeWidth={2.2} />
            </span>
            <span className="font-display text-xl font-semibold text-white">Wayfare</span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-sand-300">
            An AI travel planner that turns a city, a budget, and a few preferences into a
            complete day-by-day itinerary — built for people who'd rather be packing than
            researching.
          </p>
          <div className="mt-6 flex gap-3">
            {[Instagram, Twitter, Facebook, Mail].map((Icon, i) => (
              <a
                key={i}
                href="#"
                className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-sand-200 transition-colors hover:border-teal-400 hover:text-teal-300"
              >
                <Icon size={16} />
              </a>
            ))}
          </div>
        </div>

        {columns.map((col) => (
          <div key={col.title}>
            <h4 className="label-eyebrow text-gold-300">{col.title}</h4>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link
                    to={l.to}
                    className="text-sm text-sand-300 transition-colors hover:text-white"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-6 text-xs text-sand-400 sm:flex-row">
          <p>© {new Date().getFullYear()} Wayfare Travel Inc. All rights reserved.</p>
          <div className="flex gap-5">
            <Link to="/" className="hover:text-white">Privacy</Link>
            <Link to="/" className="hover:text-white">Terms</Link>
            <Link to="/" className="hover:text-white">Sitemap</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
