import { useSignOut } from '../hooks/useAuth'
import { useAppStore } from '../stores/appStore'

const CURRENCIES = ['USD', 'CFA', 'GHS', 'EUR', 'GBP', 'JPY']

export function Settings() {
  const currency = useAppStore((state) => state.currency)
  const setCurrency = useAppStore((state) => state.setCurrency)
  const signOut = useSignOut()
  
  return (
    <div className="mx-auto max-w-md px-5 pt-8 pb-28">
      <h1 className="text-2xl font-bold mb-6" style={{ color: 'var(--color-text-primary)' }}>Settings</h1>
      
      <div className="rounded-xl p-4 mb-4" style={{ backgroundColor: 'var(--color-surface)' }}>
        <h3 className="font-medium mb-3" style={{ color: 'var(--color-text-primary)' }}>Currency</h3>
        <div className="flex gap-2">
          {CURRENCIES.map((c) => (
            <button
              key={c}
              onClick={() => setCurrency(c)}
              className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              style={{ 
                backgroundColor: currency === c ? 'var(--color-accent)' : 'var(--color-surface-hover)',
                color: currency === c ? 'var(--color-bg)' : 'var(--color-text-primary)'
              }}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
      
      <button
        onClick={() => signOut.mutate()}
        className="w-full font-medium rounded-xl py-4 transition-colors hover:opacity-80"
        style={{ backgroundColor: 'var(--color-surface)', color: 'var(--color-danger)' }}
      >
        {signOut.isPending ? 'Signing out...' : 'Sign Out'}
      </button>
    </div>
  )
}