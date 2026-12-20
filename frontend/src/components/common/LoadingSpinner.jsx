import { motion } from 'framer-motion'
import { Compass } from 'lucide-react'

export default function LoadingSpinner({ label = 'Loading', size = 'md' }) {
  const dims = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-16 w-16' : 'h-12 w-12'

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1.4, ease: 'linear' }}
        className={`relative grid ${dims} place-items-center rounded-full border-2 border-teal-100 border-t-teal-500`}
      >
        <Compass size={size === 'lg' ? 22 : 16} className="text-teal-500" />
      </motion.div>
      {label && <p className="text-sm font-medium text-ink-400">{label}…</p>}
    </div>
  )
}
