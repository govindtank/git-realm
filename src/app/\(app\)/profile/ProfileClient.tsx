'use client'
import { useState, useEffect } from 'react'
import StatCard from '@/components/ui/StatCard'
import BadgeGrid from '@/components/ui/BadgeGrid'
import LeaderboardRow from '@/components/ui/LeaderboardRow'

interface User {
 id: string
 login: string
 name: string | null
 avatar_url: string
 total_commits: number
 streak_days: number
 last_commit_at: string | null
 kingdom_health: number
 xp: number
 rank: string
 primary_lang: string | null
 country_code: string | null
 orgs: string[]
 user_badges: any[]
}

export default function ProfileClient({ user }: { user: User }) {
 const [rankPosition, setRankPosition] = useState<number | null>(null)
 const [loading, setLoading] = useState(true)

 useEffect(() => {
 fetch('/api/leaderboard')
 .then(r => r.json())
 .then(data => {
 const pos = data.leaderboard.findIndex(u => u.login === user?.login) + 1
 setRankPosition(pos)
 setLoading(false)
 })
 }, [])

 return (
 <div className="space-y-6">
 {/* Profile Header */}
 <div className="bg-black/60 backdrop-blur-sm rounded-xl p-6 border border-white/5">
 <div className="flex items-center gap-4 mb-4">
 {user?.avatar_url && (
 <img
 src={user.avatar_url}
 alt={user?.name ?? user?.login}
 className="w-20 h-20 rounded-full"
 />
 )}
 <div>
 <h1 className="text-white text-2xl font-bold">{user?.name ?? user?.login}</h1>
 <p className="text-white/60">@{user?.login}</p>
 </div>
 </div>

 <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
 <StatCard label="Commits" value={user.total_commits ?? 0} icon="💻" />
 <StatCard label="Streak" value={user.streak_days ?? 0} icon="🔥" />
 <StatCard label="XP" value={user.xp ?? 0} icon="⭐" />
 <StatCard label="Rank" value={user.rank ?? 'settler'} icon="👑" />
 </div>

 {loading && (
 <div className="mt-4 text-center py-3 bg-black/20 rounded-lg">
 Loading rank position...
 </div>
 )}

 {!loading && rankPosition && (
 <div className="mt-4 text-center bg-green-500/10 rounded-lg border border-green-500/30 p-3">
 <p className="text-green-400 font-medium">
 You are #{rankPosition} on the global leaderboard!
 </p>
 </div>
 )}

 {/* Additional Info */}
 <div className="grid grid-cols-2 gap-4 mt-6 text-sm">
 {user.primary_lang && (
 <div className="bg-black/30 rounded-lg p-3 border border-white/5">
 <p className="text-white/50 text-xs mb-1">Primary Language</p>
 <p className="text-white font-medium capitalize">{user.primary_lang}</p>
 </div>
 )}

 {user.country_code && (
 <div className="bg-black/30 rounded-lg p-3 border border-white/5">
 <p className="text-white/50 text-xs mb-1">Country</p>
 <p className="text-white font-medium">{user.country_code}</p>
 </div>
 )}

 {user.orgs && user.orgs.length > 0 && (
 <div className="bg-black/30 rounded-lg p-3 border border-white/5">
 <p className="text-white/50 text-xs mb-1">Organizations</p>
 <p className="text-white font-medium text-sm truncate" title={user.orgs.join(', ')}>
 {user.orgs.join(', ')}
 </p>
 </div>
 )}

 <div className="bg-black/30 rounded-lg p-3 border border-white/5">
 <p className="text-white/50 text-xs mb-1">Last Commit</p>
 <p className="text-white font-medium">
 {user.last_commit_at ? new Date(user.last_commit_at).toLocaleDateString() : 'Never'}
 </p>
 </div>
 </div>
 </div>

 {/* Badges */}
 <div className="bg-black/60 backdrop-blur-sm rounded-xl p-4 border border-white/5">
 <h3 className="text-white font-semibold mb-4">Achievements</h3>
 <BadgeGrid badges={(user.user_badges as any[]) ?? []} />
 </div>
 </div>
 )
}
