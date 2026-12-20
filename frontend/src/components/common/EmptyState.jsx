import { motion } from 'framer-motion'

export default function EmptyState({
  icon: Icon,
  title = 'Nothing here yet',
  description = 'Once you add something, it will show up in this space.',
  action
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center justify-center rounded-xl2 border border-dashed border-ink-100 bg-white/60 px-6 py-16 text-center"
    >
      {Icon && (
        <div className="mb-4 grid h-14 w-14 place-items-center rounded-full bg-teal-50 text-teal-500">
          <Icon size={26} />
        </div>
      )}
      <h3 className="font-display text-lg font-semibold text-ink-800">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-ink-400">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </motion.div>
  )
}
