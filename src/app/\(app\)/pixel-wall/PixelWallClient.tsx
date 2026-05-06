'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/browser'
import PixelWallCanvas from '@/components/pixel-wall/PixelWallCanvas'
import ColorPalette from '@/components/pixel-wall/ColorPalette'
import CooldownTimer from '@/components/pixel-wall/CooldownTimer'
import WallZoneSelector from '@/components/pixel-wall/WallZoneSelector'
import { PIXEL_PALETTE } from '@/types/pixel'

interface PixelWallClientProps {
 user: any
}

export default function PixelWallClient({ user }: PixelWallClientProps) {
 const supabase = createClient()
 const [walls, setWalls] = useState<any[]>([])
 const [selectedWall, setSelectedWall] = useState<string | null>(null)
 const [selectedColor, setSelectedColor] = useState('#FFFFFF')
 const [cooldownRemaining, setCooldownRemaining] = useState(0)
 const [eligible, setEligible] = useState(false)

 // Fetch walls on mount
 useEffect(() => {
 fetch('/api/pixel/wall/list')
 .then(r => r.json())
 .then(setWalls)
 }, [])

 // Handle wall selection
 const handleWallSelect = async (wallId: string) => {
 setSelectedWall(wallId)
 
 // Check eligibility and cooldown for this user-wall combination
 if (user?.id) {
 const channel = supabase.channel(`eligibility:${user.id}:${wallId}`)
 .on(
 'postgres_changes',
 { event: '*', schema: 'public', table: 'pixel_walls', filter: `id=eq.${wallId}` },
 () => { /* Reloading wall list */ }
 )
 .subscribe()
 return () => supabase.removeChannel(channel)
 }
 }

 // Handle pixel placement
 const handlePixelPlace = async (x: number, y: number) => {
 if (!selectedWall) return
 await fetch(`/api/pixel/place`, {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({
 wallId: selectedWall,
 x,
 y,
 color: selectedColor,
 }),
 })
 
 // Reset cooldown check after placement
 if (user?.id) {
 const channel = supabase.channel(`cooldown:${user.id}:${selectedWall}`)
 .on(
 'postgres_changes',
 { event: '*', schema: 'public', table: 'users', filter: `id=eq.${user.id}` },
 () => { /* Checking cooldown */ }
 )
 .subscribe()
 return () => supabase.removeChannel(channel)
 }
 }

 // Check eligibility and cooldown when wall is selected
 useEffect(() => {
 if (!selectedWall || !user?.id) return

 const check = async () => {
 const [eligibility, cooldown] = await Promise.all([
 fetch(`/api/pixel/place?check=true`, {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ wallId: selectedWall }),
 }).then(r => r.json()),
 supabase.rpc('get_cooldown', { user_id: user.id })?.then(d => d?.ttl ?? 0),
 ])

 setEligible(eligibility?.eligible ?? false)
 setCooldownRemaining(cooldown ?? 0)
 }

 check()

 // Realtime subscription for cooldown updates
 const channel = supabase.channel(`cooldown:${user.id}:${selectedWall}`)
 .on(
 'postgres_changes',
 { event: 'UPDATE', schema: 'public', table: 'users' },
 () => check()
 )
 .subscribe()

 return () => supabase.removeChannel(channel)
 }, [selectedWall, user?.id])

 // Check eligibility on mount
 useEffect(() => {
 if (!user?.id || !selectedWall) return

 const check = async () => {
 const res = await fetch(`/api/pixel/place?check=true`, {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ wallId: selectedWall }),
 })
 const data = await res.json()
 setEligible(data?.eligible ?? false)
 }

 check()
 }, [user?.id, selectedWall])

 return (
 <div className="space-y-6">
 {eligible && !cooldownRemaining ? (
 <>
 {/* Wall Zone Selector */}
 {!selectedWall && (
 <WallZoneSelector
 onSelectWall={handleWallSelect}
 selectedWallId={selectedWall}
 />
 )}

 {/* Pixel Wall Canvas */}
 {selectedWall && (
 <div className="relative w-full aspect-square rounded-xl overflow-hidden border border-white/5 bg-[#1a1a2e]">
 <PixelWallCanvas
 wallId={selectedWall}
 selectedColor={selectedColor}
 onPixelPlace={handlePixelPlace}
 cooldownRemaining={cooldownRemaining}
 />
 </div>
 )}

 {/* Color Palette */}
 {selectedWall && (
 <div className="bg-black/60 backdrop-blur-sm rounded-xl p-4 border border-white/5">
 <h3 className="text-white font-medium mb-3 text-center">Select a color</h3>
 <ColorPalette selected={selectedColor} onSelect={setSelectedColor} />
 </div>
 )}
 </>
 ) : (
<>
 <div className="bg-black/60 backdrop-blur-sm rounded-xl p-8 border border-white/5 text-center">
 {eligible && cooldownRemaining > 0 ? (
 <>
 <p className="text-white/60 mb-4">On cooldown...</p>
 <CooldownTimer remaining={cooldownRemaining} onExpire={() => {}} />
 </>
 ) : (
<>
 {!eligible && (
 <div className="max-w-md mx-auto">
 <p className="text-orange-400 font-semibold mb-2">Need more commits</p>
 <p className="text-white/60 text-sm">
 You need to make 50+ commits before you can paint on the pixel wall.
 </p>
 </div>
 )}
 
 {!user?.id && (
 <button onClick={() => window.location.href = '/login'} className="mt-4 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm">
 Login to continue
 </button>
 )}
 </>
 )}
 </div>

 {/* Cooldown timer (always visible) */}
 {cooldownRemaining > 0 && (
 <CooldownTimer remaining={cooldownRemaining} onExpire={() => setCooldownRemaining(0)} />
 )}
 </>
 )}
 </div>
 )
}
