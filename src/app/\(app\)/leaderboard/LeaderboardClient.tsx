'use client'
import { useState, useEffect } from 'react'
import LeaderboardRow from '@/components/ui/LeaderboardRow'

interface User {
 login: string
 name: string | null
 avatar_url: string
 xp: number
 rank: string
 streak_days: number
}

export default function LeaderboardClient({ session }: { session: any }) {
 const [leaderboard, setLeaderboard] = useState<User[]>([])
 const [loading, setLoading] = useState(true)
 const [scope, setScope] = useState('global')

 useEffect(() => {
 const controller = new AbortController()

 const fetchLeaderboard = async () => {
 try {
 const res = await fetch(`/api/leaderboard?scope=${scope}`)
 const data = await res.json()
 if (data.leaderboard) {
 setLeaderboard(data.leaderboard as User[])
 }
 } catch (err) {
 console.error('Failed to fetch leaderboard:', err)
 } finally {
 setLoading(false)
 }
 }

 fetchLeaderboard()

 return () => controller.abort()
 }, [scope])

 // Find current user position
 const currentUser = session?.user?.login ?? ''
 const currentIndex = leaderboard.findIndex(u => u.login === currentUser) + 1

 return (
 <div className="space-y-6">
 {/* Scope selector */}
 <div className="flex gap-2">
 {['global', 'country:US', 'country:IN', 'language:javascript', 'language:typescript'].map(s => (
 <button
 key={s}
 onClick={() => setScope(s)}
 className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
scope === s
 ? 'bg-white/10 text-white'
 : 'bg-black/40 text-white/60 hover:bg-black/50'
 }`}
 >
 {s}
 </button>
 ))}
 </div>

 {/* Leaderboard */}
 <div className="space-y-2">
 <h3 className="text-white font-medium text-lg">Global Rankings</h3>
 
 {loading && (
 <div className="text-white/40 text-center py-8">Loading leaderboard...</div>
 )}

 {leaderboard.length === 0 && !loading && (
 <div className="text-white/40 text-center py-8">No data available yet.</div>
 )}

 {leaderboard.map((user, index) => (
 <LeaderboardRow key={user.login} user={user} index={index} isUser={currentUser === user.login} />
 ))}
 </div>

 {/* Stats summary */}
 <div className="grid grid-cols-2 gap-4 mt-8">
 <div className="bg-black/60 backdrop-blur-sm rounded-xl p-4 border border-white/5">
 <p className="text-white/50 text-xs mb-1">Top Player</p>
 <p className="text-white font-semibold">{leaderboard[0]?.login ?? 'N/A'}</p>
 </div>
 
 <div className="bg-black/60 backdrop-blur-sm rounded-xl p-4 border border-white/5">
 <p className="text-white/50 text-xs mb-1">Total Entries</p>
 <p className="text-white font-semibold">{leaderboard.length}</p>
 </div>
 </div>
 </div>
 )
}
