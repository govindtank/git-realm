'use client'
import { useState, useEffect } from 'react'
import KingdomCanvas from '@/components/kingdom/KingdomCanvas'
import KingdomHUD from '@/components/kingdom/KingdomHUD'
import KingdomPanel from '@/components/kingdom/KingdomPanel'
import DecayOverlay from '@/components/kingdom/DecayOverlay'
import StatCard from '@/components/ui/StatCard'
import BadgeGrid from '@/components/ui/BadgeGrid'
import LeaderboardRow from '@/components/ui/LeaderboardRow'

interface RealmClientProps {
 user: any
 kingdomState: any
}

export default function RealmClient({ user, kingdomState }: RealmClientProps) {
 const [kingdom, setKingdom] = useState<any>(null)
 const [syncing, setSyncing] = useState(false)
 const [lastSync, setLastSync] = useState<Date | null>(null)

 const handleSync = async () => {
 setSyncing(true)
 try {
 await fetch('/api/github/sync', { method: 'POST' })
 setLastSync(new Date())
 } finally {
 setSyncing(false)
 }
 }

 // Fetch kingdom state on mount
 useEffect(() => {
 if (kingdomState) {
 setKingdom(kingdomState)
 } else {
 fetch(`/api/kingdom/${user.login}`)
 .then(r => r.json())
 .then((data: any) => {
 setKingdom(data)
 })
 }
 }, [])

 // Realtime subscription to kingdom updates
 useEffect(() => {
 if (!user?.id) return
 const channel = supabase.channel(`kingdom:${user.id}`)
 .on(
 'postgres_changes',
 { event: '*', schema: 'public', table: 'kingdom_state', filter: `user_id=eq.${user.id}` },
 (payload) => {
 setKingdom(payload.new as any)
 }
 )
 .subscribe()

 return () => supabase.removeChannel(channel)
 }, [user])

 return (
 <div className="space-y-6">
 {/* Kingdom Canvas */}
 <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-white/5 bg-[#0d1117]">
 <KingdomCanvas kingdom={kingdom ?? { districts: {}, castleHp: 100, unlockedStructures: [] }} />
 </div>

 {/* Stats Grid */}
 <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
 <StatCard label="Total Commits" value={user.total_commits ?? 0} icon="💻" colorClass="text-blue-400" />
 <StatCard label="Streak Days" value={user.streak_days ?? 0} icon="🔥" colorClass="text-orange-400" />
 <StatCard label="XP" value={user.xp ?? 0} icon="⭐" colorClass="text-yellow-400" />
 <StatCard label="Rank" value={user.rank ?? 'settler'} icon="👑" colorClass="text-purple-400" />
 </div>

 {/* Badges */}
 <div className="bg-black/40 rounded-xl p-4 border border-white/5">
 <h3 className="text-white font-semibold mb-3">Achievements</h3>
 <BadgeGrid badges={user.user_badges ?? []} />
 </div>

 {/* Kingdom Details */}
 {kingdom && (
 <>
 <div className="bg-black/40 rounded-xl p-4 border border-white/5">
 <h3 className="text-white font-semibold mb-3">Kingdom Status</h3>
 <div className="grid grid-cols-2 gap-4 text-sm">
 <div>
 <p className="text-white/50">Castle HP</p>
 <p className={`font-medium ${kingdom.castle_hp > 60 ? 'text-green-400' : kingdom.castle_hp > 30 ? 'text-yellow-400' : 'text-red-400'}`}>
 {kingdom.castle_hp}%
 </p>
 </div>
 <div>
 <p className="text-white/50">Districts</p>
 <p className="font-medium text-white">{Object.keys(kingdom.districts).length}</p>
 </div>
 <div>
 <p className="text-white/50">Active Flags</p>
 <p className="font-medium text-white">{kingdom.active_flags?.length ?? 0}</p>
 </div>
 <div>
 <p className="text-white/50">Ruined PRs</p>
 <p className="font-medium text-white">{kingdom.ruins?.length ?? 0}</p>
 </div>
 </div>
 </div>

 {/* Sync Button */}
 <button
 onClick={handleSync}
 disabled={syncing}
 className="w-full bg-white/10 hover:bg-white/20 text-white/80 font-medium py-3 rounded-xl transition-colors disabled:opacity-50"
 >
 {syncing ? 'Syncing...' : 'Sync GitHub Data'}
 </button>
 <p className="text-center text-white/40 text-xs mt-2">
 Last synced: {lastSync?.toLocaleString() ?? 'Never'}
 </p>
 </>
 )}
 </div>
 )
}
