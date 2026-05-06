'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/browser'

interface Props {
 onSelectWall: (wallId: string) => void
 selectedWallId?: string | null
}

export default function WallZoneSelector({ onSelectWall, selectedWallId }: Props) {
 const [walls, setWalls] = useState<Array<{ id: string; wallType: string; wallKey: string }>[]>([])
 const supabase = createClient()

 useEffect(() => {
 const channel = supabase
 .channel('wall-list')
 .on(
 'postgres_changes',
 { event: '*', schema: 'public', table: 'pixel_walls' },
 () => {
 fetch('/api/pixel/wall/list').then(r => r.json()).then(setWalls)
 }
 )
 .subscribe()

 return () => supabase.removeChannel(channel)
 }, [])

 return (
 <div className="bg-black/60 backdrop-blur-sm rounded-xl p-3 mb-4">
 <p className="text-white/50 text-xs mb-2">Select a wall zone:</p>
 <div className="grid grid-cols-3 gap-2">
 {walls.map(wall => (
 <button
 key={wall.id}
 onClick={() => onSelectWall(wall.id)}
 className={`px-2 py-1.5 rounded text-xs transition-colors ${
 selectedWallId === wall.id
 ? 'bg-white/20 text-white'
 : 'bg-white/5 text-white/60 hover:bg-white/10'
 }`}
 >
 {wall.wallType}: {wall.wallKey}
 </button>
 ))}
 {walls.length === 0 && (
 <p className="text-white/40 text-xs">Loading walls...</p>
 )}
 </div>
 </div>
 )
}
