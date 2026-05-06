'use client'
import { useEffect, useRef, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/browser'
import type { PixelEvent } from '@/types/pixel'

interface Props {
 wallId: string
 selectedColor: string
 onPixelPlace: (x: number, y: number) => Promise<void>
 cooldownRemaining: number
}

export default function PixelWallCanvas({
 wallId,
 selectedColor,
 onPixelPlace,
 cooldownRemaining,
}: Props) {
 const canvasRef = useRef<HTMLCanvasElement>(null)
 const containerRef = useRef<HTMLDivElement>(null)
 const [tooltip, setTooltip] = useState<{ x: number; y: number; pixel?: PixelEvent } | null>(null)
 const [scale, setScale] = useState(1)
 const WALL_SIZE = 512
 const PIXEL_SIZE = 1

 // Initial load
 useEffect(() => {
 const canvas = canvasRef.current
 if (!canvas) return
 const ctx = canvas.getContext('2d')!
 ctx.fillStyle = '#1a1a2e'
 ctx.fillRect(0, 0, WALL_SIZE, WALL_SIZE)

 fetch(`/api/pixel/wall/${wallId}`)
 .then(r => r.json())
 .then(({ pixels }: { pixels: PixelEvent[] }) => {
 if (!pixels) return
 pixels.forEach(({ x, y, color }) => {
 ctx.fillStyle = color
 ctx.fillRect(x, y, PIXEL_SIZE, PIXEL_SIZE)
 })
 })
 }, [wallId])

 // Realtime subscription
 useEffect(() => {
 const supabase = createClient()
 let batch: PixelEvent[] = []
 let rafId: number

 const flush = () => {
 const canvas = canvasRef.current
 if (!canvas || batch.length === 0) return
 const ctx = canvas.getContext('2d')!
 batch.forEach(({ x, y, color }) => {
 ctx.fillStyle = color
 ctx.fillRect(x, y, PIXEL_SIZE, PIXEL_SIZE)
 })
 batch = []
 }

 const channel = supabase
 .channel(`wall:${wallId}`)
 .on(
 'postgres_changes',
 { event: 'INSERT', schema: 'public', table: 'pixel_events', filter: `wall_id=eq.${wallId}` },
 (payload) => {
 batch.push(payload.new as PixelEvent)
 cancelAnimationFrame(rafId)
 rafId = requestAnimationFrame(flush)
 }
 )
 .subscribe()

 return () => {
 supabase.removeChannel(channel)
 cancelAnimationFrame(rafId)
 }
 }, [wallId])

 // Scale canvas to container
 useEffect(() => {
 if (!containerRef.current) return
 const observer = new ResizeObserver(entries => {
 const width = entries[0].contentRect.width
 setScale(Math.floor(width / WALL_SIZE) || 1)
 })
 observer.observe(containerRef.current)
 return () => observer.disconnect()
 }, [])

 const getPixelCoords = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
 const canvas = canvasRef.current!
 const rect = canvas.getBoundingClientRect()
 const x = Math.floor((e.clientX - rect.left) / (rect.width / WALL_SIZE))
 const y = Math.floor((e.clientY - rect.top) / (rect.height / WALL_SIZE))
 return { x: Math.max(0, Math.min(WALL_SIZE - 1, x)), y: Math.max(0, Math.min(WALL_SIZE - 1, y)) }
 }, [])

 const handleClick = useCallback(async (e: React.MouseEvent<HTMLCanvasElement>) => {
 if (cooldownRemaining > 0) return
 const { x, y } = getPixelCoords(e)
 await onPixelPlace(x, y)
 // Optimistic draw
 const ctx = canvasRef.current?.getContext('2d')
 if (ctx) {
 ctx.fillStyle = selectedColor
 ctx.fillRect(x, y, PIXEL_SIZE, PIXEL_SIZE)
 }
 }, [cooldownRemaining, getPixelCoords, onPixelPlace, selectedColor])

 return (
 <div ref={containerRef} className="relative w-full aspect-square select-none">
 <canvas
 ref={canvasRef}
 width={WALL_SIZE}
 height={WALL_SIZE}
 style={{
 width: '100%',
 height: '100%',
 imageRendering: 'pixelated',
 cursor: cooldownRemaining > 0 ? 'not-allowed' : 'crosshair',
 }}
 onClick={handleClick}
 onMouseMove={(e) => {
 const { x, y } = getPixelCoords(e)
 setTooltip({ x: e.clientX, y: e.clientY })
 }}
 onMouseLeave={() => setTooltip(null)}
 />
 {tooltip && (
 <div
 className="absolute pointer-events-none bg-black/80 text-white text-xs px-2 py-1 rounded"
 style={{ left: tooltip.x + 8, top: tooltip.y - 28 }}
 >
 {tooltip.pixel
 ? `@${tooltip.pixel.user?.login ?? 'unknown'}`
 : `${tooltip.x}, ${tooltip.y}`}
 </div>
 )}
 </div>
 )
}
