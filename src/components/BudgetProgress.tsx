import { formatMoney } from '../lib/utils'
import { useAppStore } from '../stores/appStore'
import type { Budget } from '../types'

interface BudgetProgressProps {
  budget: Budget
  spent: number
}

export function BudgetProgress({ budget, spent }: BudgetProgressProps) {
  const currency = useAppStore((state) => state.currency)
  const percentage = Math.min((spent / budget.amount_limit) * 100, 100)
  const isOverBudget = spent > budget.amount_limit
  
  return (
    <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--color-surface)' }}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-lg">{budget.category?.emoji || '📦'}</span>
          <span className="font-medium" style={{ color: 'var(--color-text-primary)' }}>{budget.category?.name}</span>
        </div>
        <span className={isOverBudget ? 'font-semibold' : ''} style={{ color: isOverBudget ? 'var(--color-danger)' : 'var(--color-text-secondary)' }}>
          {formatMoney(spent, currency)} / {formatMoney(budget.amount_limit, currency)}
        </span>
      </div>
      
      <div className="h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--color-surface-hover)' }}>
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ 
            width: `${percentage}%`,
            backgroundColor: isOverBudget ? 'var(--color-danger)' : percentage > 80 ? 'var(--color-warning)' : 'var(--color-accent)'
          }}
        />
      </div>
      
      {isOverBudget && (
        <p className="text-xs mt-2" style={{ color: 'var(--color-danger)' }}>
          Over budget by {formatMoney(spent - budget.amount_limit, currency)}
        </p>
      )}
    </div>
  )
}