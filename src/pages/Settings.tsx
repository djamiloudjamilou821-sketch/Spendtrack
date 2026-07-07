import { useSignOut } from '../hooks/useAuth'
import { useAppStore } from '../stores/appStore'
import { Share, Smartphone, Globe } from 'lucide-react'

const CURRENCIES = ['USD', 'CFA', 'GHS', 'EUR', 'GBP', 'JPY']

export function Settings() {
  const currency = useAppStore((state) => state.currency)
  const setCurrency = useAppStore((state) => state.setCurrency)
  const signOut = useSignOut()

  return (
    <div className="mx-auto max-w-md px-5 pt-8 pb-28">
      <h1 className="text-2xl font-bold mb-6" style={{ color: 'var(--color-text-primary)' }}>Settings</h1>

      {/* Currency */}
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
                color: currency === c ? 'var(--color-bg)' : 'var(--color-text-primary)',
              }}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Install App */}
      <div className="rounded-xl p-4 mb-4" style={{ backgroundColor: 'var(--color-surface)' }}>
        <div className="flex items-center gap-2 mb-2">
          <Smartphone className="h-4 w-4" style={{ color: 'var(--color-accent)' }} />
          <h3 className="font-medium" style={{ color: 'var(--color-text-primary)' }}>Install App</h3>
        </div>
        <p className="text-sm mb-3" style={{ color: 'var(--color-text-secondary)' }}>
          Add SpendTrack to your home screen for quick access like a real app.
        </p>
        <div className="space-y-3">
          <div className="rounded-lg p-3" style={{ backgroundColor: 'var(--color-bg)' }}>
            <p className="text-sm font-medium mb-1" style={{ color: 'var(--color-text-primary)' }}>Android (Chrome)</p>
            <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
              Tap menu (⋮) → "Add to Home Screen" or "Install App"
            </p>
          </div>
          <div className="rounded-lg p-3" style={{ backgroundColor: 'var(--color-bg)' }}>
            <p className="text-sm font-medium mb-1 flex items-center gap-1" style={{ color: 'var(--color-text-primary)' }}>
              iPhone (Safari) <Share className="h-3 w-3" />
            </p>
            <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
              Tap Share button → "Add to Home Screen"
            </p>
          </div>
        </div>
      </div>

      {/* About */}
      <div className="rounded-xl p-4 mb-6" style={{ backgroundColor: 'var(--color-surface)' }}>
        <div className="flex items-center gap-2 mb-2">
          <Globe className="h-4 w-4" style={{ color: 'var(--color-accent)' }} />
          <h3 className="font-medium" style={{ color: 'var(--color-text-primary)' }}>About</h3>
        </div>
        <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          SpendTrack v1.0 — Track every penny, effortlessly.
        </p>
      </div>

      {/* Sign Out */}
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