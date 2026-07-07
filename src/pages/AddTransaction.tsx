import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { ArrowDown, ChevronDown, ChevronUp, Loader2 } from 'lucide-react'
import type { Category } from '../types'

export function AddTransaction() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [categoryId, setCategoryId] = useState<string | null>(null)
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [error, setError] = useState<string | null>(null)
  const [showCategories, setShowCategories] = useState(false)

  const { data: categories = [], isLoading: categoriesLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('id,name,emoji,color')
        .order('name')
      if (error) throw error
      return data as Category[]
    },
  })

  // Auto-select first category when loaded
  useEffect(() => {
    if (categories.length > 0 && !categoryId) {
      setCategoryId(categories[0].id)
    }
  }, [categories, categoryId])

  const selectedCategory = categories.find(c => c.id === categoryId)

  const reset = () => {
    setAmount('')
    setNote('')
    setDate(new Date().toISOString().slice(0, 10))
    setError(null)
    setShowCategories(false)
  }

  const mutation = useMutation({
    mutationFn: async () => {
      const num = parseFloat(amount)
      if (!num || num <= 0) throw new Error('Enter an amount')
      if (!categoryId) throw new Error('Pick a category')
      
      const { data: u } = await supabase.auth.getUser()
      if (!u.user) throw new Error('Not signed in')
      
      const { error } = await supabase.from('transactions').insert({
        user_id: u.user.id,
        category_id: categoryId,
        amount: num,
        note: note.trim() || null,
        occurred_on: date,
      })
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['transactions'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      qc.invalidateQueries({ queryKey: ['budgets'] })
      reset()
      navigate('/')
    },
    onError: (e: Error) => {
      setError(e.message)
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    mutation.mutate()
  }

  const handleCategorySelect = (id: string) => {
    setCategoryId(id)
    setShowCategories(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0" 
        style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
        onClick={() => navigate('/')}
      />
      
      {/* Sheet */}
      <div 
        className="relative w-full max-w-md mx-auto rounded-t-3xl p-6 pb-10 animate-in slide-in-from-bottom duration-300"
        style={{ 
          backgroundColor: 'var(--color-surface)',
          borderTop: '1px solid var(--color-surface-hover)'
        }}
      >
        {/* Drag handle */}
        <div className="flex justify-center mb-4">
          <div 
            className="w-12 h-1.5 rounded-full"
            style={{ backgroundColor: 'var(--color-surface-hover)' }}
          />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
            Add expense
          </h2>
          <button 
            onClick={() => navigate('/')}
            className="p-2 rounded-full transition-colors"
            style={{ backgroundColor: 'var(--color-surface-hover)' }}
          >
            <ArrowDown size={18} style={{ color: 'var(--color-text-secondary)' }} />
          </button>
        </div>

        {/* Error */}
        {error && (
          <div 
            className="rounded-xl p-3 mb-4 text-sm"
            style={{ backgroundColor: 'rgba(239,68,68,0.1)', color: 'var(--color-danger)', border: '1px solid var(--color-danger)' }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Amount */}
          <div className="flex flex-col items-center gap-2">
            <label 
              className="text-xs uppercase tracking-wider"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              Amount
            </label>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl" style={{ color: 'var(--color-text-secondary)' }}>$</span>
              <input
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                autoFocus
                className="w-44 border-0 bg-transparent text-center text-5xl font-bold tracking-tight outline-none tabular-nums"
                style={{ color: 'var(--color-text-primary)' }}
              />
            </div>
          </div>

          {/* Category - Collapsed / Expanded */}
          <div>
            <label 
              className="block mb-2 text-xs uppercase tracking-wider"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              Category
            </label>
            
            {categoriesLoading ? (
              <div className="flex items-center gap-2 py-4" style={{ color: 'var(--color-text-secondary)' }}>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-sm">Loading...</span>
              </div>
            ) : categories.length === 0 ? (
              <p className="text-sm py-4" style={{ color: 'var(--color-danger)' }}>
                No categories found. Sign out and back in.
              </p>
            ) : (
              <>
                {/* Selected Category Button */}
                <button
                  type="button"
                  onClick={() => setShowCategories(!showCategories)}
                  className="w-full flex items-center justify-between rounded-xl px-4 py-3.5 transition-all"
                  style={{
                    backgroundColor: 'var(--color-bg)',
                    border: '1px solid var(--color-surface-hover)',
                  }}
                >
                  <div className="flex items-center gap-3">
                    {selectedCategory ? (
                      <>
                        <span className="text-xl">{selectedCategory.emoji}</span>
                        <span className="font-medium" style={{ color: 'var(--color-text-primary)' }}>
                          {selectedCategory.name}
                        </span>
                      </>
                    ) : (
                      <span style={{ color: 'var(--color-text-secondary)' }}>Select a category</span>
                    )}
                  </div>
                  {showCategories ? (
                    <ChevronUp size={18} style={{ color: 'var(--color-text-secondary)' }} />
                  ) : (
                    <ChevronDown size={18} style={{ color: 'var(--color-text-secondary)' }} />
                  )}
                </button>

                {/* Category Grid - Hidden by default */}
                {showCategories && (
                  <div 
                    className="mt-2 grid grid-cols-4 gap-2 p-3 rounded-xl animate-in fade-in slide-in-from-top-2 duration-200"
                    style={{ backgroundColor: 'var(--color-bg)' }}
                  >
                    {categories.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => handleCategorySelect(c.id)}
                        className="flex flex-col items-center gap-1 rounded-2xl border p-2.5 transition active:scale-95"
                        style={{
                          backgroundColor: categoryId === c.id ? 'var(--color-accent)' + '20' : 'transparent',
                          borderColor: categoryId === c.id ? 'var(--color-accent)' : 'var(--color-surface-hover)',
                        }}
                      >
                        <span className="text-2xl">{c.emoji}</span>
                        <span 
                          className="truncate text-[10px] font-medium"
                          style={{ color: 'var(--color-text-primary)' }}
                        >
                          {c.name}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Date & Note */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label 
                className="block text-xs uppercase tracking-wider mb-1"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl px-3 py-2.5 text-sm focus:outline-none"
                style={{
                  backgroundColor: 'var(--color-bg)',
                  border: '1px solid var(--color-surface-hover)',
                  color: 'var(--color-text-primary)',
                }}
              />
            </div>
            <div>
              <label 
                className="block text-xs uppercase tracking-wider mb-1"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                Note
              </label>
              <input
                type="text"
                placeholder="Optional"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={120}
                className="w-full rounded-xl px-3 py-2.5 text-sm focus:outline-none"
                style={{
                  backgroundColor: 'var(--color-bg)',
                  border: '1px solid var(--color-surface-hover)',
                  color: 'var(--color-text-primary)',
                }}
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={mutation.isPending}
            className="h-12 w-full rounded-xl text-base font-semibold transition-all active:scale-[0.98] disabled:opacity-50"
            style={{ 
              backgroundColor: 'var(--color-accent)', 
              color: 'var(--color-bg)' 
            }}
          >
            {mutation.isPending ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving...
              </span>
            ) : (
              'Add expense'
            )}
          </button>
        </form>
      </div>
    </div>
  )
}