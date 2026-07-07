import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { formatMoney, monthKey, monthLabel } from '../lib/utils'
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, Tooltip } from 'recharts'
import { ArrowUpRight, Download } from 'lucide-react'
import { useAppStore } from '../stores/appStore'
import { usePWA } from '../hooks/usePWA'

type Tx = {
  id: string
  amount: number
  note: string | null
  occurred_on: string
  category_id: string | null
  categories: { name: string; emoji: string; color: string } | null
}

export function Dashboard() {
  const currency = useAppStore((state) => state.currency)
  const { installPrompt, isInstalled, install } = usePWA()

  const monthStart = monthKey()
  const sixMonthsAgo = new Date()
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5)
  sixMonthsAgo.setDate(1)

  const { data: txs = [], isLoading } = useQuery({
    queryKey: ['dashboard', 'tx'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('transactions')
        .select('id,amount,note,occurred_on,category_id,categories(name,emoji,color)')
        .gte('occurred_on', sixMonthsAgo.toISOString().slice(0, 10))
        .order('occurred_on', { ascending: false })
      if (error) throw error
      return (data as unknown as Tx[]) ?? []
    },
  })

  const monthTx = txs.filter((t) => t.occurred_on >= monthStart)
  const monthTotal = monthTx.reduce((s, t) => s + Number(t.amount), 0)

  const byCat = new Map<string, { name: string; color: string; value: number; emoji: string }>()
  for (const t of monthTx) {
    const key = t.category_id ?? 'none'
    const name = t.categories?.name ?? 'Uncategorized'
    const color = t.categories?.color ?? '#64748b'
    const emoji = t.categories?.emoji ?? '💸'
    const cur = byCat.get(key) ?? { name, color, emoji, value: 0 }
    cur.value += Number(t.amount)
    byCat.set(key, cur)
  }
  const donut = Array.from(byCat.values()).sort((a, b) => b.value - a.value)

  const months: { key: string; label: string; total: number }[] = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date()
    d.setDate(1)
    d.setMonth(d.getMonth() - i)
    const key = monthKey(d)
    months.push({ key, label: d.toLocaleDateString(undefined, { month: 'short' }), total: 0 })
  }
  for (const t of txs) {
    const k = t.occurred_on.slice(0, 7) + '-01'
    const m = months.find((x) => x.key === k)
    if (m) m.total += Number(t.amount)
  }

  const recent = txs.slice(0, 5)

  return (
    <div className="mx-auto max-w-md px-5 pt-8 pb-28">
      <header className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
            {monthLabel()}
          </p>
          
          {installPrompt && !isInstalled && (
            <button
              onClick={install}
              className="flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-full transition-all active:scale-95"
              style={{ backgroundColor: 'var(--color-accent)', color: 'var(--color-bg)' }}
            >
              <Download className="h-3 w-3" />
              Install App
            </button>
          )}
        </div>
        
        <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>Spent this month</p>
        <h1 className="mt-1 text-5xl font-bold tracking-tight tabular-nums" style={{ color: 'var(--color-text-primary)' }}>
          {formatMoney(monthTotal, currency)}
        </h1>
      </header>

      <section className="rounded-3xl p-5" style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-surface-hover)' }}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>By category</h2>
          <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>{monthTx.length} expenses</span>
        </div>
        {donut.length === 0 ? (
          <p className="py-10 text-center text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            {isLoading ? 'Loading...' : 'No expenses yet this month. Tap + to add one.'}
          </p>
        ) : (
          <div className="flex items-center gap-4">
            <div className="h-36 w-36 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={donut} dataKey="value" innerRadius={42} outerRadius={64} paddingAngle={2} stroke="none">
                    {donut.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="flex-1 space-y-2">
              {donut.slice(0, 5).map((d) => {
                const pct = monthTotal > 0 ? Math.round((d.value / monthTotal) * 100) : 0
                return (
                  <li key={d.name} className="flex items-center justify-between gap-2 text-sm">
                    <span className="flex items-center gap-1.5 truncate">
                      <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: d.color }} />
                      <span className="truncate" style={{ color: 'var(--color-text-primary)' }}>{d.name}</span>
                    </span>
                    <span className="tabular-nums text-xs" style={{ color: 'var(--color-text-secondary)' }}>{pct}%</span>
                  </li>
                )
              })}
            </ul>
          </div>
        )}
      </section>

      <section className="mt-4 rounded-3xl p-5" style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-surface-hover)' }}>
        <h2 className="mb-3 text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>6-month trend</h2>
        <div className="h-32">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={months} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }} axisLine={false} tickLine={false} />
              <Tooltip
                cursor={{ stroke: 'var(--color-surface-hover)' }}
                contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-surface-hover)', borderRadius: '12px', fontSize: '12px', color: 'var(--color-text-primary)' }}
                formatter={(v: any) => formatMoney(Number(v), currency)}
                labelStyle={{ color: 'var(--color-text-secondary)' }}
              />
              <Line type="monotone" dataKey="total" stroke="var(--color-accent)" strokeWidth={2.5} dot={{ fill: 'var(--color-accent)', r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="mt-4">
        <div className="mb-2 flex items-center justify-between px-1">
          <h2 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>Recent</h2>
          <Link to="/transactions" className="flex items-center gap-0.5 text-xs font-medium transition-opacity hover:opacity-80" style={{ color: 'var(--color-accent)' }}>
            See all <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
        <ul className="space-y-2">
          {recent.length === 0 && (
            <li className="rounded-2xl p-6 text-center text-sm" style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-surface-hover)', color: 'var(--color-text-secondary)' }}>
              No transactions yet.
            </li>
          )}
          {recent.map((t) => (
            <li key={t.id} className="flex items-center gap-3 rounded-2xl p-3" style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-surface-hover)' }}>
              <div className="flex h-10 w-10 items-center justify-center rounded-full text-lg" style={{ background: (t.categories?.color ?? '#64748b') + '26' }}>
                {t.categories?.emoji ?? '💸'}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>{t.note || t.categories?.name || 'Expense'}</p>
                <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                  {new Date(t.occurred_on).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                </p>
              </div>
              <p className="tabular-nums text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>−{formatMoney(Number(t.amount), currency)}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}