'use client'
import type { KingdomUser } from '@/types/kingdom'

interface Props {
 user: KingdomUser
 onSync: () => void
 syncing: boolean
}

export default function KingdomHUD({ user, onSync, syncing }: Props) {
 return (
 <div className="absolute top-4 left-4 right-4 flex items-start justify-between pointer-events-none">
 {/* Streak + castle health */}
 <div className="bg-black/60 backdrop-blur-sm rounded-xl p-3 pointer-events-auto">
 <div className="flex items-center gap-3">
 <div>
 <p className="text-xs text-white/50 mb-0.5">Streak</p>
 <p className="text-2xl font-medium text-white leading-none">
 {user.streakDays}
 <span className="text-sm text-orange-400 ml-1">days</span>
 </p>
 </div>
 <div className="w-px h-8 bg-white/10" />
 <div>
 <p className="text-xs text-white/50 mb-0.5">Castle HP</p>
 <div className="flex items-center gap-1.5">
 <div className="w-24 h-2 bg-white/10 rounded-full overflow-hidden">
 <div
 className="h-full rounded-full transition-all"
 style={{
 width: `${user.kingdomHealth}%`,
 background: user.kingdomHealth > 60
 ? '#4D96FF'
 : user.kingdomHealth > 30
 ? '#FFD93D'
 : '#FF6B6B',
 }}
 />
 </div>
 <span className="text-xs text-white/60">{user.kingdomHealth}%</span>
 </div>
 </div>
 </div>
 </div>
 </div>

 {/* Rank + sync */}
 <div className="bg-black/60 backdrop-blur-sm rounded-xl p-3 pointer-events-auto flex items-center gap-3">
 <div className="text-right">
 <p className="text-xs text-white/50 mb-0.5">Rank</p>
 <p className="text-sm font-medium text-white capitalize">{user.rank}</p>
 </div>
 <button
 onClick={onSync}
 disabled={syncing}
 className="text-xs bg-white/10 hover:bg-white/20 text-white/70 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
 >
 {syncing ? 'Syncing…' : 'Sync'}
 </button>
 </div>
 </div>
 )
}
