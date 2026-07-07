import { Link, useLocation } from 'react-router-dom'
import { Home, PlusCircle, PiggyBank, Settings } from 'lucide-react'

export function BottomNav() {
  const location = useLocation()
  
  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/add', icon: PlusCircle, label: 'Add' },
    { path: '/budgets', icon: PiggyBank, label: 'Budgets' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ]
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50" style={{ backgroundColor: 'var(--color-surface)', borderTop: '1px solid var(--color-surface-hover)' }}>
      <div className="max-w-md mx-auto flex justify-around py-2">
        {navItems.map(({ path, icon: Icon, label }) => (
          <Link
            key={path}
            to={path}
            className="flex flex-col items-center gap-0.5 px-4 py-1 rounded-lg transition-colors"
            style={{ color: location.pathname === path ? 'var(--color-accent)' : 'var(--color-text-secondary)' }}
          >
            <Icon size={22} />
            <span className="text-[10px] font-medium">{label}</span>
          </Link>
        ))}
      </div>
    </nav>
  )
}