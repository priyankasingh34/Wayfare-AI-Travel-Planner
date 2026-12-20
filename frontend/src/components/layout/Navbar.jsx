import { useState, useEffect } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Compass, Menu, X, User, LogOut } from 'lucide-react'
import { isAuthenticated, logout, getStoredUser } from '../../lib/auth.js'

const navLinks = [
  { label: 'Explore', to: '/destinations' },
  { label: 'Hotels', to: '/hotels' },
  { label: 'AI Planner', to: '/planner' },
  { label: 'Dashboard', to: '/dashboard' }
]

export default function Navbar({ variant = 'default' }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const authed = isAuthenticated()
  const user = getStoredUser()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setOpen(false), [location.pathname])

  const transparent = variant === 'transparent' && !scrolled

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        transparent ? 'bg-transparent' : 'bg-sand-100/90 backdrop-blur-md shadow-soft'
      }`}
    >
      <nav className="container-page flex items-center justify-between py-4">
        <Link to="/" className="flex items-center gap-2 group">
          <span
            className={`grid h-9 w-9 place-items-center rounded-full transition-colors ${
              transparent ? 'bg-white/15' : 'bg-teal-500'
            }`}
          >
            <Compass
              size={18}
              className={transparent ? 'text-white' : 'text-white'}
              strokeWidth={2.2}
            />
          </span>
          <span
            className={`font-display text-xl font-semibold tracking-tight ${
              transparent ? 'text-white' : 'text-ink-800'
            }`}
          >
            Wayfare
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  transparent
                    ? isActive
                      ? 'bg-white/15 text-white'
                      : 'text-white/85 hover:bg-white/10 hover:text-white'
                    : isActive
                      ? 'bg-teal-50 text-teal-600'
                      : 'text-ink-600 hover:bg-ink-50 hover:text-ink-800'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {authed ? (
            <>
              <Link
                to="/profile"
                className={`text-sm font-semibold transition-colors ${
                  transparent ? 'text-white/90 hover:text-white' : 'text-ink-600 hover:text-ink-800'
                }`}
              >
                {user?.first_name || user?.username || 'Profile'}
              </Link>
              <button
                onClick={handleLogout}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold shadow-soft transition-all hover:shadow-card active:scale-[0.98] ${
                  transparent ? 'bg-white text-ink-800' : 'bg-teal-500 text-white hover:bg-teal-600'
                }`}
              >
                <LogOut size={15} />
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className={`text-sm font-semibold transition-colors ${
                  transparent ? 'text-white/90 hover:text-white' : 'text-ink-600 hover:text-ink-800'
                }`}
              >
                Log in
              </Link>
              <Link
                to="/register"
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold shadow-soft transition-all hover:shadow-card active:scale-[0.98] ${
                  transparent ? 'bg-white text-ink-800' : 'bg-teal-500 text-white hover:bg-teal-600'
                }`}
              >
                <User size={15} />
                Sign up
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setOpen(!open)}
          className={`grid h-10 w-10 place-items-center rounded-full md:hidden ${
            transparent ? 'text-white' : 'text-ink-700'
          }`}
          aria-label="Toggle menu"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden border-t border-ink-50 bg-sand-100 md:hidden"
          >
            <div className="container-page flex flex-col gap-1 py-4">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `rounded-xl px-4 py-3 text-sm font-medium ${
                      isActive ? 'bg-teal-50 text-teal-600' : 'text-ink-600'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <div className="mt-2 flex gap-3 border-t border-ink-50 pt-4">
                {authed ? (
                  <>
                    <Link to="/profile" className="btn-secondary flex-1">
                      Profile
                    </Link>
                    <button onClick={handleLogout} className="btn-primary flex-1">
                      Log out
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="btn-secondary flex-1">
                      Log in
                    </Link>
                    <Link to="/register" className="btn-primary flex-1">
                      Sign up
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
