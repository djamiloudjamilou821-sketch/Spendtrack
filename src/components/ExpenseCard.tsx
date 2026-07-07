import { Trash2 } from 'lucide-react'
import { formatMoney } from '../lib/utils'
import { useAppStore } from '../stores/appStore'
import { useDeleteTransaction } from '../hooks/useTransactions'
import type { Transaction } from '../types'

interface ExpenseCardProps {
  transaction: Transaction
}

export function ExpenseCard({ transaction }: ExpenseCardProps) {
  const currency = useAppStore((state) => state.currency)
  const deleteMutation = useDeleteTransaction()
  
  return (
    <div className="rounded-xl p-4 flex items-center gap-3" style={{ backgroundColor: 'var(--color-surface)' }}>
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0"
        style={{ backgroundColor: (transaction.category?.color ?? '#64748b') + '20' }}
      >
        {transaction.category?.emoji || '📦'}
      </div>
      
      <div className="flex-1 min-w-0">
        <p className="font-medium truncate" style={{ color: 'var(--color-text-primary)' }}>
          {transaction.note || transaction.category?.name || 'Unknown'}
        </p>
        <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
          {new Date(transaction.occurred_on).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </p>
      </div>
      
      <div className="text-right shrink-0">
        <p className="font-semibold tabular-nums" style={{ color: 'var(--color-text-primary)' }}>
          {formatMoney(transaction.amount, currency)}
        </p>
        <button
          onClick={() => deleteMutation.mutate(transaction.id)}
          className="transition-colors mt-1"
          style={{ color: 'var(--color-text-secondary)' }}
          onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-danger)')}
          onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  )
}