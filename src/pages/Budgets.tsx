import { useState } from 'react'
import { useBudgets, useUpsertBudget } from '../hooks/useBudgets'
import { useTransactions } from '../hooks/useTransactions'
import { useCategories } from '../hooks/useCategories'
import { getCurrentMonth, monthLabel } from '../lib/utils'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export function Budgets() {
  const [month, setMonth] = useState(getCurrentMonth())
  const { data: budgets } = useBudgets(month)
  const { data: transactions } = useTransactions(month)
  const { data: categories } = useCategories()
  const upsertBudget = useUpsertBudget()
  
  const [editingCategory, setEditingCategory] = useState<string | null>(null)
  const [editAmount, setEditAmount] = useState('')
  
  const changeMonth = (delta: number) => {
    const [year, monthNum] = month.split('-').map(Number)
    const date = new Date(year, monthNum - 1 + delta)
    setMonth(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`)
  }
  
  const handleSaveBudget = (categoryId: string) => {
    if (!editAmount) return
    upsertBudget.mutate({
      category_id: categoryId,
      month,
      amount_limit: parseFloat(editAmount),
    })
    setEditingCategory(null)
    setEditAmount('')
  }
  
  const getSpent = (categoryId: string) => {
    return transactions
      ?.filter((t) => t.category_id === categoryId)
      .reduce((sum, t) => sum + Number(t.amount), 0) || 0
  }
  
  return (
    <div className="mx-auto max-w-md px-5 pt-8 pb-28">
      <div className="flex items-center justify-between mb-6">
        <button onClick={() => changeMonth(-1)} className="p-2 rounded-lg hover:opacity-80" style={{ backgroundColor: 'var(--color-surface)' }}>
          <ChevronLeft size={20} style={{ color: 'var(--color-text-primary)' }} />
        </button>
        <h1 className="text-lg font-semibold" style={{ color: 'var(--color-text-primary)' }}>{monthLabel(new Date(month + '-01'))} Budgets</h1>
        <button onClick={() => changeMonth(1)} className="p-2 rounded-lg hover:opacity-80" style={{ backgroundColor: 'var(--color-surface)' }}>
          <ChevronRight size={20} style={{ color: 'var(--color-text-primary)' }} />
        </button>
      </div>
      
      <div className="space-y-4">
        {categories?.map((cat) => {
          const budget = budgets?.find((b) => b.category_id === cat.id)
          const spent = getSpent(cat.id)
          const percentage = budget ? Math.min((spent / budget.amount_limit) * 100, 100) : 0
          const isOver = budget ? spent > budget.amount_limit : false
          
          return (
            <div key={cat.id} className="rounded-xl p-4" style={{ backgroundColor: 'var(--color-surface)' }}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{cat.emoji}</span>
                  <span className="font-medium" style={{ color: 'var(--color-text-primary)' }}>{cat.name}</span>
                </div>
                
                {editingCategory === cat.id ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={editAmount}
                      onChange={(e) => setEditAmount(e.target.value)}
                      className="w-20 rounded px-2 py-1 text-sm focus:outline-none"
                      style={{ backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-surface-hover)', color: 'var(--color-text-primary)' }}
                      placeholder="Limit"
                      autoFocus
                    />
                    <button onClick={() => handleSaveBudget(cat.id)} className="text-sm font-medium" style={{ color: 'var(--color-accent)' }}>
                      Save
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setEditingCategory(cat.id)
                      setEditAmount(budget?.amount_limit.toString() || '')
                    }}
                    className="text-sm hover:opacity-80"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    {budget ? `Limit: $${budget.amount_limit}` : 'Set budget'}
                  </button>
                )}
              </div>
              
              {budget && (
                <>
                  <div className="flex justify-between text-sm mb-2">
                    <span style={{ color: isOver ? 'var(--color-danger)' : 'var(--color-text-secondary)' }}>
                      {isOver ? 'Over budget!' : `${Math.round(percentage)}% used`}
                    </span>
                    <span className="tabular-nums" style={{ color: 'var(--color-text-primary)' }}>
                      ${spent.toFixed(2)} / ${budget.amount_limit.toFixed(2)}
                    </span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--color-surface-hover)' }}>
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ 
                        width: `${percentage}%`,
                        backgroundColor: isOver ? 'var(--color-danger)' : percentage > 80 ? 'var(--color-warning)' : 'var(--color-accent)'
                      }}
                    />
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}