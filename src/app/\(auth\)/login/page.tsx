'use client'
import { signIn } from 'next-auth/react'
import { useState } from 'react'

export default function LoginPage() {
 const [error, setError] = useState('')
 const [loading, setLoading] = useState(false)

 const handleLogin = async (e: React.FormEvent) => {
 e.preventDefault()
 setLoading(true)
 
 try {
 await signIn('github', { callbackUrl: '/realm' })
 } catch (err) {
 console.error('Sign in error:', err)
 setError(err instanceof Error ? err.message : 'Login failed. Please try again.')
 setLoading(false)
 }
 }

 return (
 <div className="min-h-screen flex items-center justify-center bg-[#0d1117]">
 <div className="bg-black/60 backdrop-blur-sm rounded-2xl p-8 max-w-md w-full border border-white/5 mx-4">
 <h1 className="text-2xl font-bold text-white mb-2 text-center">Git Realm</h1>
 <p className="text-white/60 text-center mb-8">Build your kingdom with your GitHub commits</p>

 {error && (
 <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mb-4">
 <p className="text-red-400 text-sm">{error}</p>
 </div>
 )}

 <form onSubmit={handleLogin}>
 <button
 type="submit"
 disabled={loading}
 className={`w-full py-3 rounded-xl font-medium transition-colors ${
loading
 ? 'bg-white/10 text-white/50 cursor-not-allowed'
 : 'bg-white text-black hover:bg-white/90'
 }`}
 >
 {loading ? 'Redirecting...' : 'Continue with GitHub'}
 </button>
 </form>

 <div className="mt-6 flex items-center gap-4 text-xs text-white/50">
 <span>Built with</span>
 <span className="text-lg">🏰</span>
 </div>
 </div>
 </div>
 )
}
