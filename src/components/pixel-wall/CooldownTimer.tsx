'use client'
import { useEffect, useState } from 'react'
import { COOLDOWN_SECONDS } from '@/types/pixel'

interface Props {
 remaining: number
 onExpire: () => void
}

export default function CooldownTimer({ remaining, onExpire }: Props) {
 const [secs, setSecs] = useState(remaining)

 useEffect(() => {
 setSecs(remaining)
 }, [remaining])

 useEffect(() => {
 if (secs <= 0) { onExpire(); return }
 const id = setTimeout(() => setSecs(s => s - 1), 1000)
 return () => clearTimeout(id)
 }, [secs, onExpire])

 if (secs <= 0) return null

 const pct = (secs / COOLDOWN_SECONDS) * 100

 return (
 <div className="flex items-center gap-2 px-3 py-1.5 bg-black/40 rounded-lg text-xs text-white/70">
 <div className="w-16 h-1.5 bg-white/10 rounded-full overflow-hidden">
 <div
 className="h-full bg-orange-400 rounded-full transition-all"
 style={{ width: `${pct}%` }}
 />
 </div>
 <span>{Math.floor(secs / 60)}:{String(secs % 60).padStart(2, '0')}</span>
 </div>
 )
}
