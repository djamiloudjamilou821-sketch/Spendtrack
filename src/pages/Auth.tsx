import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSignIn, useSignUp } from '../hooks/useAuth'
import { Wallet, Eye, EyeOff, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react'

export function Auth() {
  const navigate = useNavigate()
  const [isSignUp, setIsSignUp] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  
  const signIn = useSignIn()
  const signUp = useSignUp()
  
  const isLoading = signIn.isPending || signUp.isPending
  const error = signIn.error?.message || signUp.error?.message
  const success = signUp.isSuccess && !signIn.isSuccess
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (isSignUp) {
      if (password !== confirmPassword) return
      signUp.mutate(
        { email, password },
        {
          onSuccess: () => {
            setTimeout(() => {
              signIn.mutate(
                { email, password },
                { onSuccess: () => navigate('/') }
              )
            }, 1000)
          },
        }
      )
    } else {
      signIn.mutate(
        { email, password },
        { onSuccess: () => navigate('/') }
      )
    }
  }
  
  const toggleMode = () => {
    setIsSignUp(!isSignUp)
    signIn.reset()
    signUp.reset()
    setPassword('')
    setConfirmPassword('')
  }
  
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-5 relative overflow-hidden" style={{ backgroundColor: 'var(--color-bg)' }}>
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full blur-3xl" style={{ backgroundColor: 'var(--color-accent)', opacity: 0.05 }} />
        <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full blur-3xl" style={{ backgroundColor: 'var(--color-accent)', opacity: 0.05 }} />
      </div>
      
      <div className="w-full max-w-sm relative z-10">
        <div className="flex flex-col items-center mb-10">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ backgroundColor: 'var(--color-accent)', opacity: 0.1 }}>
            <Wallet className="w-8 h-8" style={{ color: 'var(--color-accent)' }} />
          </div>
          <h1 className="text-3xl font-bold tracking-tight" style={{ color: 'var(--color-text-primary)' }}>SpendTrack</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--color-text-secondary)' }}>Track every penny, effortlessly</p>
        </div>
        
        {error && (
          <div className="rounded-xl p-3 mb-4 flex items-start gap-2.5" style={{ backgroundColor: 'var(--color-danger)', opacity: 0.1, border: '1px solid var(--color-danger)' }}>
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--color-danger)' }} />
            <p className="text-sm" style={{ color: 'var(--color-danger)' }}>{error}</p>
          </div>
        )}
        
        {success && (
          <div className="rounded-xl p-3 mb-4 flex items-start gap-2.5" style={{ backgroundColor: 'var(--color-accent)', opacity: 0.1, border: '1px solid var(--color-accent)' }}>
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--color-accent)' }} />
            <p className="text-sm" style={{ color: 'var(--color-accent)' }}>Account created! Signing you in...</p>
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--color-text-secondary)' }}>Email address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl px-4 py-3.5 focus:outline-none transition-all"
              style={{ 
                backgroundColor: 'var(--color-surface)', 
                border: '1px solid var(--color-surface-hover)',
                color: 'var(--color-text-primary)'
              }}
              placeholder="you@example.com"
              required
              disabled={isLoading}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--color-text-secondary)' }}>Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl px-4 py-3.5 pr-12 focus:outline-none transition-all"
                style={{ 
                  backgroundColor: 'var(--color-surface)', 
                  border: '1px solid var(--color-surface-hover)',
                  color: 'var(--color-text-primary)'
                }}
                placeholder="••••••••"
                required
                minLength={6}
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {isSignUp && (
              <p className="text-xs mt-1.5 ml-1" style={{ color: 'var(--color-text-secondary)' }}>Must be at least 6 characters</p>
            )}
          </div>
          
          {isSignUp && (
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--color-text-secondary)' }}>Confirm password</label>
              <input
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl px-4 py-3.5 focus:outline-none transition-all"
                style={{ 
                  backgroundColor: 'var(--color-surface)', 
                  border: confirmPassword && password !== confirmPassword ? '1px solid var(--color-danger)' : '1px solid var(--color-surface-hover)',
                  color: 'var(--color-text-primary)'
                }}
                placeholder="••••••••"
                required
                disabled={isLoading}
              />
              {confirmPassword && password !== confirmPassword && (
                <p className="text-xs mt-1.5 ml-1" style={{ color: 'var(--color-danger)' }}>Passwords don't match</p>
              )}
            </div>
          )}
          
          <button
            type="submit"
            disabled={isLoading || (isSignUp && password !== confirmPassword) || (isSignUp && password.length < 6)}
            className="w-full font-semibold rounded-xl py-3.5 transition-all active:scale-[0.98] flex items-center justify-center gap-2 mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ backgroundColor: 'var(--color-accent)', color: 'var(--color-bg)' }}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {isSignUp ? 'Creating account...' : 'Signing in...'}
              </>
            ) : isSignUp ? (
              'Create Account'
            ) : (
              'Sign In'
            )}
          </button>
        </form>
        
        <div className="mt-8 text-center">
          <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              type="button"
              onClick={toggleMode}
              className="font-medium hover:underline transition-colors"
              style={{ color: 'var(--color-accent)' }}
            >
              {isSignUp ? 'Sign in' : 'Create one'}
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}