import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, User, Eye, EyeOff, Compass, ArrowRight, Check, AlertCircle } from 'lucide-react'
import { register as registerUser } from '../lib/auth.js'

function slugifyUsername(name, email) {
  const base = (name || email.split('@')[0] || 'traveler')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 20) || 'traveler'
  return `${base}${Math.floor(1000 + Math.random() * 9000)}`
}

export default function Register() {
  const [showPassword, setShowPassword] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirmPassword) {
      setError("Passwords don't match.")
      return
    }

    setLoading(true)
    try {
      await registerUser({
        name: form.name,
        username: slugifyUsername(form.name, form.email),
        email: form.email,
        password: form.password,
        confirmPassword: form.confirmPassword
      })
      navigate('/dashboard')
    } catch (err) {
      const data = err.response?.data
      const detail =
        data?.email?.[0] || data?.password?.[0] || data?.confirm_password?.[0] || data?.detail ||
        'Could not create your account. Please check your details and try again.'
      setError(detail)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex items-center justify-center bg-sand-100 px-6 py-12 order-2 lg:order-1">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-sm"
        >
          <Link to="/" className="mb-8 flex items-center gap-2 lg:hidden">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-teal-500">
              <Compass size={18} className="text-white" />
            </span>
            <span className="font-display text-xl font-semibold text-ink-800">Wayfare</span>
          </Link>

          <h1 className="font-display text-2xl font-semibold text-ink-800">Create your account</h1>
          <p className="mt-2 text-sm text-ink-400">
            Already planning with us?{' '}
            <Link to="/login" className="font-semibold text-teal-600 hover:text-teal-700">
              Log in
            </Link>
          </p>

          {error && (
            <div className="mt-5 flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
              <AlertCircle size={16} className="shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink-500">Full name</label>
              <div className="relative">
                <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-300" />
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Aarav Kapoor"
                  className="input-field pl-11"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink-500">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-300" />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="input-field pl-11"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink-500">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-300" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  className="input-field px-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-300 hover:text-ink-600"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink-500">
                Confirm password
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-300" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  placeholder="••••••••"
                  className="input-field pl-11"
                />
              </div>
            </div>

            <label className="flex items-start gap-2 text-xs text-ink-500">
              <input
                type="checkbox"
                required
                className="mt-0.5 h-4 w-4 rounded border-ink-200 accent-teal-500"
              />
              I agree to the Terms of Service and Privacy Policy
            </label>

            <button type="submit" disabled={loading} className="btn-primary w-full text-base">
              {loading ? 'Creating account…' : 'Create account'}
              <ArrowRight size={16} />
            </button>
          </form>
        </motion.div>
      </div>

      <div className="relative hidden overflow-hidden lg:block order-1 lg:order-2">
        <img
          src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=1400&auto=format&fit=crop"
          alt="Sunset over mountains"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-900/85 via-ink-900/10 to-ink-900/40" />
        <div className="absolute inset-0 flex flex-col justify-between p-10">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-white/15 backdrop-blur">
              <Compass size={18} className="text-white" />
            </span>
            <span className="font-display text-xl font-semibold text-white">Wayfare</span>
          </Link>
          <div className="max-w-md">
            <p className="label-eyebrow text-gold-300">Join 48,000+ travelers</p>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-white">
              Start with a destination. Leave with a full itinerary.
            </h2>
            <ul className="mt-5 space-y-2">
              {['AI-generated day plans', 'Transparent budgets', 'Curated hidden gems'].map(
                (item) => (
                  <li key={item} className="flex items-center gap-2 text-sm text-white/85">
                    <Check size={15} className="text-gold-300" />
                    {item}
                  </li>
                )
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
