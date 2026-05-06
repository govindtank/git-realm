'use client'
import type { District } from '@/types/kingdom'
import { BIOME_LABELS } from '@/lib/kingdom/biomes'

interface Props {
 district: District | null
}

export default function KingdomPanel({ district }: Props) {
 if (!district) return null

 return (
 <div className="absolute top-4 right-4 bottom-20 w-80 bg-black/60 backdrop-blur-sm rounded-xl p-4 overflow-y-auto">
 <div className="flex items-center gap-3 mb-4">
 <div className="w-12 h-12 rounded-lg" style={{ backgroundColor: BIOME_LABELS[district.tile] }} />
 <div>
 <h3 className="text-white font-semibold text-lg">{BIOME_LABELS[district.tile]}</h3>
 <p className="text-white/50 text-xs">Language: {district.language}</p>
 </div>
 </div>

 <div className="space-y-4">
 <div className="bg-white/5 rounded-lg p-3">
 <p className="text-white/50 text-xs mb-1">District Level</p>
 <p className="text-white font-medium">{district.level}/5</p>
 </div>

 <div className="bg-white/5 rounded-lg p-3">
 <p className="text-white/50 text-xs mb-1">Total Commits</p>
 <p className="text-white font-medium">{district.commitCount.toLocaleString()}</p>
 </div>

 <div className="bg-white/5 rounded-lg p-3">
 <p className="text-white/50 text-xs mb-1">Last Activity</p>
 <p className="text-white font-medium text-sm truncate">
 {new Date(district.lastActivity).toLocaleDateString()}
 </p>
 </div>

 <div className="bg-white/5 rounded-lg p-3">
 <p className="text-white/50 text-xs mb-1">Buildings</p>
 <div className="flex flex-wrap gap-1">
 {district.buildings.map((b, i) => (
 <span key={i} className="text-xs px-2 py-1 bg-white/10 rounded">{b}</span>
 ))}
 </div>
 </div>
 </div>
 </div>
 )
}
