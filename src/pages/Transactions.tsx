import { useState } from 'react'
import { useTransactions } from '../hooks/useTransactions'
import { useCategories } from '../hooks/useCategories'
import { ExpenseCard } from '../components/ExpenseCard'
import { getCurrentMonth, monthLabel } from '../lib/utils'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export function Transactions() {
  const [month, setMonth] = useState(getCurrentMonth())
  const { data: transactions } = useTransactions(month)
  const { data: categories } = useCategories()
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  
  const filtered = selectedCategory === 'all'
    ? transactions
    : transactions?.filter((t) => t.category_id === selectedCategory)
  
  const changeMonth = (delta: number) => {
    const [year, monthNum] = month.split('-').map(Number)
    const date = new Date(year, monthNum - 1 + delta)
    setMonth(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`)
  }
  
  return (
    <div className="mx-auto max-w-md px-5 pt-8 pb-28">
      <div className="flex items-center justify-between mb-6">
        <button onClick={() => changeMonth(-1)} className="p-2 rounded-lg hover:opacity-80" style={{ backgroundColor: 'var(--color-surface)' }}>
          <ChevronLeft size={20} style={{ color: 'var(--color-text-primary)' }} />
        </button>
        <h1 className="text-lg font-semibold" style={{ color: 'var(--color-text-primary)' }}>{monthLabel(new Date(month + '-01'))}</h1>
        <button onClick={() => changeMonth(1)} className="p-2 rounded-lg hover:opacity-80" style={{ backgroundColor: 'var(--color-surface)' }}>
          <ChevronRight size={20} style={{ color: 'var(--color-text-primary)' }} />
        </button>
      </div>
      
      <div className="flex gap-2 overflow-x-auto no-scrollbar mb-6">
        <button
          onClick={() => setSelectedCategory('all')}
          className="px-4 py-2 rounded-full text-sm whitespace-nowrap transition-colors"
          style={{ 
            backgroundColor: selectedCategory === 'all' ? 'var(--color-accent)' : 'var(--color-surface)',
            color: selectedCategory === 'all' ? 'var(--color-bg)' : 'var(--color-text-primary)'
          }}
        >
          All
        </button>
        {categories?.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className="px-4 py-2 rounded-full text-sm whitespace-nowrap transition-colors"
            style={{ 
              backgroundColor: selectedCategory === cat.id ? 'var(--color-accent)' : 'var(--color-surface)',
              color: selectedCategory === cat.id ? 'var(--color-bg)' : 'var(--color-text-primary)'
            }}
          >
            {cat.emoji} {cat.name}
          </button>
        ))}
      </div>
      
      <div className="space-y-3">
        {filtered?.map((t) => (
          <ExpenseCard key={t.id} transaction={t} />
        ))}
        {filtered?.length === 0 && (
          <p className="text-center py-12 text-sm" style={{ color: 'var(--color-text-secondary)' }}>No transactions this month</p>
        )}
      </div>
    </div>
  )
}