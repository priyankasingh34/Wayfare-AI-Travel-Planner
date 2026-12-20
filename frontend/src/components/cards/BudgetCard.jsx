import { Wallet } from 'lucide-react'

export default function BudgetCard({ budget }) {
  const percentSpent = Math.round((budget.spent / budget.totalBudget) * 100)

  return (
    <div className="card-surface p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-gold-100 text-gold-600">
            <Wallet size={17} />
          </span>
          <h3 className="font-display text-base font-semibold text-ink-800">Budget Summary</h3>
        </div>
        <span className="text-xs font-semibold text-ink-400">This year</span>
      </div>

      <div className="mt-5">
        <div className="flex items-end justify-between">
          <p className="font-display text-3xl font-semibold text-ink-800">
            ₹{budget.spent.toLocaleString('en-IN')}
          </p>
          <p className="text-xs text-ink-400">
            of ₹{budget.totalBudget.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-ink-50">
          <div
            className="h-full rounded-full bg-gradient-to-r from-teal-400 to-teal-600"
            style={{ width: `${percentSpent}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-ink-400">
          {percentSpent}% used · ₹{budget.remaining.toLocaleString('en-IN')} remaining
        </p>
      </div>

      <div className="mt-5 space-y-3 border-t border-ink-50 pt-4">
        {budget.categories.map((c) => (
          <div key={c.label} className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-ink-500">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: c.color }}
              />
              {c.label}
            </span>
            <span className="font-semibold text-ink-700">
              ₹{c.amount.toLocaleString('en-IN')}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
