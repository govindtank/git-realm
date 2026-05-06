'use client'
import { useState } from 'react'

interface User {
 login: string
 name: string | null
 avatar_url: string
 xp: number
 rank: string
 streak_days: number
}

interface Props {
 user: User
 index: number
 isUser?: boolean
}

export default function LeaderboardRow({ user, index, isUser }: Props) {
 const [showTooltip, setShowTooltip] = useState(false)

 return (
 <div
 className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
isUser
 ? 'bg-gradient-to-r from-orange-500/20 to-orange-500/10 border border-orange-500/30'
 : 'hover:bg-white/5'
 }`}
 onMouseEnter={() => setShowTooltip(true)}
 onMouseLeave={() => setShowTooltip(false)}
 >
 {/* Rank badge */}
 <div className={`text-sm font-medium w-6 text-center ${
index === 0 ? 'text-yellow-400' :
index === 1 ? 'text-gray-300' :
index === 2 ? 'text-orange-400' :
'white/50'
}`}>
{index + 1}
</div>

 {/* User info */}
 <div className="flex-1">
 {user.avatar_url && (
 <img
 src={user.avatar_url}
 alt={user.name ?? user.login}
 className="w-8 h-8 rounded-full"
 />
 )}
 <div className="ml-2">
 <p className={`text-sm font-medium truncate ${isUser ? 'text-orange-400' : 'white'}`}>
 {user.name ?? user.login}
 </p>
 <p className="text-white/40 text-xs capitalize">{user.rank}</p>
 </div>
 </div>

 {/* Stats */}
 <div className="text-right">
 <p className={`text-sm font-medium ${isUser ? 'text-orange-400' : 'white'}`}>
 {user.xp.toLocaleString()}
 </p>
 <p className="text-white/40 text-xs">XP</p>
 </div>
 </div>

 {/* Tooltip */}
 {showTooltip && (
 <div className="absolute left-full ml-2 top-0 bg-black/90 text-white text-xs rounded p-2 whitespace-nowrap z-50">
 {user.name ?? user.login} — {user.xp} XP ({user.rank})
 </div>
 )}
 </div>
 )
}
